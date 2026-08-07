import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { surfaceCardClass } from '../../components/ui/formStyles';
import { fetchDashboardStats, fetchRecentCustomers, fetchRecentInvoices, fetchTopCustomers } from '../../lib/analytics';
import { generateBusinessInsights } from '../../lib/ai';
import type { Customer, InvoiceStatus } from '../../types/database';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalRevenue: 0,
    invoiceCount: 0,
    pendingCount: 0,
    paidCount: 0,
    overdueCount: 0,
    draftCount: 0,
    outstandingAmount: 0,
    unpaidCount: 0,
    paidPercentage: 0,
    monthlyRevenue: [] as Array<{ month: string; revenue: number; count: number }>,
  });
  const [recentInvoices, setRecentInvoices] = useState<Array<Record<string, unknown>>>([]);
  const [recentCustomers, setRecentCustomers] = useState<Customer[]>([]);
  const [topCustomers, setTopCustomers] = useState<Array<{ id: string; full_name: string; revenue: number; invoiceCount: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        const [dashboardStats, recent, top, customers] = await Promise.all([
          fetchDashboardStats(user.id),
          fetchRecentInvoices(user.id),
          fetchTopCustomers(user.id),
          fetchRecentCustomers(user.id),
        ]);
        setStats(dashboardStats);
        setRecentInvoices(recent);
        setTopCustomers(top);
        setRecentCustomers(customers);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user]);

  const insights = generateBusinessInsights(stats);
  const symbol = '₦';

  if (loading) {
    return (
      <AppLayout title="Dashboard">
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-24 rounded-2xl border border-[#1F2937] bg-[#111827]/80" />
            ))}
          </div>
          <div className="h-32 rounded-2xl border border-[#1F2937] bg-[#111827]/80" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title="Dashboard"
      actions={
        <Link to="/invoice" className="bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors">
          + New Invoice
        </Link>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5 mb-8">
        <StatCard label="Total Revenue" value={`${symbol}${stats.totalRevenue.toLocaleString()}`} icon="💰" accent="text-[#10B981]" />
        <StatCard label="Outstanding" value={`${symbol}${stats.outstandingAmount.toLocaleString()}`} icon="⏳" accent="text-amber-400" />
        <StatCard label="Paid" value={`${stats.paidCount} / ${stats.invoiceCount}`} icon="✅" accent="text-[#10B981]" />
        <StatCard label="Paid Ratio" value={`${stats.paidPercentage}%`} icon="📈" accent="text-[#3B82F6]" />
      </div>

      {insights.length > 0 && (
        <div className={`${surfaceCardClass} p-6 mb-8`}>
          <h2 className="text-white font-bold mb-4">✨ Business Insights</h2>
          <div className="space-y-3">
            {insights.map((insight, i) => (
              <div
                key={i}
                className={`text-sm px-4 py-3 rounded-lg border ${
                  insight.type === 'warning' ? 'border-red-500/30 bg-red-500/10 text-red-300' :
                  insight.type === 'tip' ? 'border-[#3B82F6]/30 bg-[#3B82F6]/10 text-blue-300' :
                  'border-[#10B981]/30 bg-[#10B981]/10 text-green-300'
                }`}
              >
                {insight.message}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-[1.15fr_0.85fr] gap-6 lg:gap-8">
        <div className="space-y-6">
          <div className={`${surfaceCardClass} p-6`}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-white font-bold">Revenue Trend</h2>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">Last 6 months</span>
            </div>
            <div className="space-y-3">
              {stats.monthlyRevenue.length === 0 ? (
                <p className="text-sm text-[#9CA3AF]">No revenue trend yet.</p>
              ) : stats.monthlyRevenue.map((month) => (
                <div key={month.month} className="rounded-xl border border-[#1F2937] bg-[#0B1220] p-3">
                  <div className="mb-2 flex items-center justify-between text-sm">
                    <span className="text-[#9CA3AF]">{new Date(`${month.month}-01`).toLocaleDateString('en', { month: 'short', year: 'numeric' })}</span>
                    <span className="font-semibold text-white">{symbol}{month.revenue.toLocaleString()}</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#1F2937]">
                    <div className="h-2 rounded-full bg-[#10B981]" style={{ width: `${Math.max(8, (month.revenue / Math.max(...stats.monthlyRevenue.map((item) => item.revenue), 1)) * 100)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className={`${surfaceCardClass} p-6`}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-white font-bold">Recent Invoices</h2>
              <Link to="/invoices" className="text-sm font-semibold text-[#3B82F6] hover:underline">View all</Link>
            </div>
            {recentInvoices.length === 0 ? (
              <EmptyState
                title="No invoices yet"
                description="Create your first invoice to see it here."
                action={<Link to="/invoice" className="bg-[#3B82F6] text-white rounded-lg px-4 py-2 text-sm font-medium">Create Invoice</Link>}
              />
            ) : (
              <div className="space-y-3">
                {recentInvoices.map((inv) => (
                  <Link key={inv.id as string} to={`/invoices/${inv.id}`} className="flex flex-col gap-2 rounded-xl border border-[#1F2937] bg-[#0B1220] p-3 transition-colors hover:border-[#3B82F6]/50 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-white font-medium text-sm">{inv.invoice_number as string}</p>
                      <p className="text-[#9CA3AF] text-xs">{(inv.customers as { full_name: string } | null)?.full_name || 'No client'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-white text-sm font-medium">{symbol}{Number(inv.total).toLocaleString()}</span>
                      <StatusBadge status={inv.status as InvoiceStatus} />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className={`${surfaceCardClass} p-6`}>
            <h2 className="text-white font-bold mb-4">Recent Customers</h2>
            {recentCustomers.length === 0 ? (
              <p className="text-[#9CA3AF] text-sm text-center py-8">No customer data yet.</p>
            ) : (
              <div className="space-y-3">
                {recentCustomers.map((customer) => (
                  <Link key={customer.id} to={`/customers/${customer.id}`} className="flex items-center justify-between rounded-xl border border-[#1F2937] bg-[#0B1220] p-3 transition-colors hover:border-[#3B82F6]/50">
                    <div>
                      <p className="text-white font-medium text-sm">{customer.full_name}</p>
                      <p className="text-[#9CA3AF] text-xs">{customer.email || 'No email'}</p>
                    </div>
                    <span className="text-[#3B82F6] text-sm font-semibold">View</span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className={`${surfaceCardClass} p-6`}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-white font-bold">Top Customers</h2>
              <Link to="/customers" className="text-sm font-semibold text-[#3B82F6] hover:underline">See all</Link>
            </div>
            {topCustomers.length === 0 ? (
              <p className="text-[#9CA3AF] text-sm text-center py-8">No customer data yet.</p>
            ) : (
              <div className="space-y-3">
                {topCustomers.map((customer, i) => (
                  <Link key={customer.id} to={`/customers/${customer.id}`} className="flex items-center justify-between rounded-xl border border-[#1F2937] bg-[#0B1220] p-3 transition-colors hover:border-[#3B82F6]/50">
                    <div className="flex items-center gap-3">
                      <span className="text-[#9CA3AF] text-sm font-bold">#{i + 1}</span>
                      <span className="text-white font-medium text-sm">{customer.full_name}</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[#10B981] text-sm font-medium">{symbol}{customer.revenue.toLocaleString()}</p>
                      <p className="text-[#9CA3AF] text-xs">{customer.invoiceCount} invoices</p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default DashboardPage;
