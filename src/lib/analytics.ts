import { supabase } from './supabase';
import type { AnalyticsData, DashboardStats, InvoiceStatus, TopCustomer } from '../types/database';
import { resolveInvoiceStatus } from './invoiceUtils';

export const fetchDashboardStats = async (userId: string): Promise<DashboardStats> => {
  const { data, error } = await supabase
    .from('invoices')
    .select('status, total, due_date')
    .eq('user_id', userId);

  if (error) throw error;

  const invoices = (data ?? []).map((inv) => ({
    ...inv,
    status: resolveInvoiceStatus(inv.status as InvoiceStatus, inv.due_date),
  }));

  return {
    totalRevenue: invoices.filter((i) => i.status === 'paid').reduce((s, i) => s + Number(i.total), 0),
    invoiceCount: invoices.length,
    pendingCount: invoices.filter((i) => i.status === 'pending').length,
    paidCount: invoices.filter((i) => i.status === 'paid').length,
    overdueCount: invoices.filter((i) => i.status === 'overdue').length,
    draftCount: invoices.filter((i) => i.status === 'draft').length,
  };
};

export const fetchRecentInvoices = async (userId: string, limit = 5) => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, customers(name)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return (data ?? []).map((inv) => ({
    ...inv,
    status: resolveInvoiceStatus(inv.status, inv.due_date),
  }));
};

export const fetchTopCustomers = async (userId: string, limit = 5): Promise<TopCustomer[]> => {
  const { data, error } = await supabase
    .from('invoices')
    .select('total, status, customer_id, customers(id, name)')
    .eq('user_id', userId)
    .eq('status', 'paid');

  if (error) throw error;

  const customerMap = new Map<string, TopCustomer>();

  for (const inv of data ?? []) {
    const customer = inv.customers as unknown as { id: string; name: string } | null;
    if (!customer) continue;

    const existing = customerMap.get(customer.id) ?? {
      id: customer.id,
      name: customer.name,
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

export const fetchAnalytics = async (userId: string): Promise<AnalyticsData> => {
  const { data, error } = await supabase
    .from('invoices')
    .select('total, status, currency, created_at, due_date, customer_id, customers(name)')
    .eq('user_id', userId);

  if (error) throw error;

  const invoices = (data ?? []).map((inv) => ({
    ...inv,
    status: resolveInvoiceStatus(inv.status as InvoiceStatus, inv.due_date),
  }));

  const monthlyMap = new Map<string, { revenue: number; count: number }>();
  const statusMap = new Map<InvoiceStatus, number>();
  const currencyMap = new Map<string, number>();
  const customerMap = new Map<string, TopCustomer>();

  let paidTotal = 0;
  let paidCount = 0;

  for (const inv of invoices) {
    const date = new Date(inv.created_at);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    const monthEntry = monthlyMap.get(monthKey) ?? { revenue: 0, count: 0 };
    monthEntry.count += 1;

    if (inv.status === 'paid') {
      monthEntry.revenue += Number(inv.total);
      paidTotal += Number(inv.total);
      paidCount += 1;

      const customer = inv.customers as unknown as { id: string; name: string } | null;
      if (customer) {
        const existing = customerMap.get(customer.id) ?? {
          id: customer.id,
          name: customer.name,
          revenue: 0,
          invoiceCount: 0,
        };
        existing.revenue += Number(inv.total);
        existing.invoiceCount += 1;
        customerMap.set(customer.id, existing);
      }
    }

    monthlyMap.set(monthKey, monthEntry);
    statusMap.set(inv.status, (statusMap.get(inv.status) ?? 0) + 1);
    currencyMap.set(inv.currency, (currencyMap.get(inv.currency) ?? 0) + 1);
  }

  const monthlyRevenue = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-12)
    .map(([month, stats]) => ({ month, ...stats }));

  return {
    monthlyRevenue,
    statusStats: Array.from(statusMap.entries()).map(([status, count]) => ({ status, count })),
    topCustomers: Array.from(customerMap.values()).sort((a, b) => b.revenue - a.revenue).slice(0, 5),
    currencyStats: Array.from(currencyMap.entries()).map(([currency, count]) => ({ currency, count })),
    averageInvoiceValue: paidCount > 0 ? paidTotal / paidCount : 0,
    totalInvoices: invoices.length,
  };
};
