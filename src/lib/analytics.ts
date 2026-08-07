import { supabase } from './supabase';
import type { AnalyticsData, Customer, DashboardStats, InvoiceStatus, ServiceStat, TopCustomer } from '../types/database';
import { resolveInvoiceStatus } from './invoiceUtils';

export const fetchDashboardStats = async (userId: string): Promise<DashboardStats> => {
  const { data, error } = await supabase
    .from('invoices')
    .select('status, total, due_date, created_at')
    .eq('user_id', userId);

  if (error) throw error;

  const invoices = (data ?? []).map((inv) => ({
    ...inv,
    status: resolveInvoiceStatus(inv.status as InvoiceStatus, inv.due_date as string | null),
  }));

  const monthlyMap = new Map<string, { revenue: number; count: number }>();
  for (const inv of invoices) {
    const date = new Date(inv.created_at as string);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthEntry = monthlyMap.get(monthKey) ?? { revenue: 0, count: 0 };
    if (inv.status === 'paid') {
      monthEntry.revenue += Number(inv.total);
    }
    monthEntry.count += 1;
    monthlyMap.set(monthKey, monthEntry);
  }

  const monthlyRevenue = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, stats]) => ({ month, ...stats }));

  const outstandingAmount = invoices
    .filter((invoice) => invoice.status === 'pending' || invoice.status === 'overdue')
    .reduce((sum, invoice) => sum + Number(invoice.total), 0);
  const pendingCount = invoices.filter((invoice) => invoice.status === 'pending').length;
  const overdueCount = invoices.filter((invoice) => invoice.status === 'overdue').length;
  const paidCount = invoices.filter((invoice) => invoice.status === 'paid').length;
  const invoiceCount = invoices.length;

  return {
    totalRevenue: invoices.filter((invoice) => invoice.status === 'paid').reduce((sum, invoice) => sum + Number(invoice.total), 0),
    invoiceCount,
    pendingCount,
    paidCount,
    overdueCount,
    draftCount: invoices.filter((invoice) => invoice.status === 'draft').length,
    outstandingAmount,
    unpaidCount: pendingCount + overdueCount,
    paidPercentage: invoiceCount > 0 ? Math.round((paidCount / invoiceCount) * 100) : 0,
    monthlyRevenue,
  };
};

export const fetchRecentInvoices = async (userId: string, limit = 5) => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, customers(full_name)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []).map((inv) => ({
    ...inv,
    status: resolveInvoiceStatus(inv.status as InvoiceStatus, inv.due_date as string | null),
  }));
};

export const fetchTopCustomers = async (userId: string, limit = 5): Promise<TopCustomer[]> => {
  const { data, error } = await supabase
    .from('invoices')
    .select('total, status, customer_id, customers(id, full_name)')
    .eq('user_id', userId)
    .eq('status', 'paid');

  if (error) throw error;

  const customerMap = new Map<string, TopCustomer>();

  for (const inv of data ?? []) {
    const customer = inv.customers as unknown as { id: string; full_name: string } | null;
    if (!customer) continue;

    const existing = customerMap.get(customer.id) ?? {
      id: customer.id,
      full_name: customer.full_name,
      revenue: 0,
      invoiceCount: 0,
    };

    existing.revenue += Number(inv.total);
    existing.invoiceCount += 1;
    customerMap.set(customer.id, existing);
  }

  return Array.from(customerMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
};

export const fetchRecentCustomers = async (userId: string, limit = 5): Promise<Customer[]> => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []) as Customer[];
};

export const fetchAnalytics = async (userId: string): Promise<AnalyticsData> => {
  const { data, error } = await supabase
    .from('invoices')
    .select('total, status, currency, created_at, due_date, customer_id, customers(full_name), invoice_items(description, amount)')
    .eq('user_id', userId);

  if (error) {
    console.error('fetchAnalytics supabase error:', error);
    throw error;
  }

  const invoices = (data ?? []).map((inv) => ({
    ...inv,
    status: resolveInvoiceStatus(inv.status as InvoiceStatus, inv.due_date as string | null),
  }));

  const monthlyMap = new Map<string, { revenue: number; count: number }>();
  const statusMap = new Map<InvoiceStatus, number>();
  const currencyMap = new Map<string, number>();
  const customerMap = new Map<string, TopCustomer>();
  const serviceMap = new Map<string, ServiceStat>();

  let paidTotal = 0;
  let paidCount = 0;

  for (const inv of invoices) {
    const date = new Date(inv.created_at as string);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthEntry = monthlyMap.get(monthKey) ?? { revenue: 0, count: 0 };
    monthEntry.count += 1;

    if (inv.status === 'paid') {
      monthEntry.revenue += Number(inv.total);
      paidTotal += Number(inv.total);
      paidCount += 1;

      const customer = inv.customers as unknown as { id: string; full_name: string } | null;
      if (customer) {
        const existing = customerMap.get(customer.id) ?? {
          id: customer.id,
          full_name: customer.full_name,
          revenue: 0,
          invoiceCount: 0,
        };
        existing.revenue += Number(inv.total);
        existing.invoiceCount += 1;
        customerMap.set(customer.id, existing);
      }
    }

    const items = (inv.invoice_items as Array<{ description: string; amount: number }> | undefined) ?? [];
    for (const item of items) {
      if (!item.description?.trim()) continue;
      const existing = serviceMap.get(item.description) ?? { service: item.description, count: 0, revenue: 0 };
      existing.count += 1;
      existing.revenue += Number(item.amount);
      serviceMap.set(item.description, existing);
    }

    monthlyMap.set(monthKey, monthEntry);
    statusMap.set(inv.status, (statusMap.get(inv.status) ?? 0) + 1);
    currencyMap.set(inv.currency as string, (currencyMap.get(inv.currency as string) ?? 0) + 1);
  }

  const monthlyRevenue = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, stats]) => ({ month, ...stats }));

  const outstandingAmount = invoices
    .filter((invoice) => invoice.status === 'pending' || invoice.status === 'overdue')
    .reduce((sum, invoice) => sum + Number(invoice.total), 0);

  return {
    monthlyRevenue,
    statusStats: Array.from(statusMap.entries()).map(([status, count]) => ({ status, count })),
    topCustomers: Array.from(customerMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    currencyStats: Array.from(currencyMap.entries()).map(([currency, count]) => ({ currency, count })),
    averageInvoiceValue: paidCount > 0 ? paidTotal / paidCount : 0,
    totalInvoices: invoices.length,
    outstandingAmount,
    monthlyIncome: monthlyRevenue.at(-1)?.revenue ?? 0,
    topServices: Array.from(serviceMap.values()).sort((a, b) => b.count - a.count || b.revenue - a.revenue).slice(0, 5),
  };
};
