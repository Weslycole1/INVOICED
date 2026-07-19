import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { surfaceCardClass } from '../../components/ui/formStyles';
import { fetchDashboardStats, fetchRecentInvoices, fetchTopCustomers } from '../../lib/analytics';
import { generateBusinessInsights } from '../../lib/ai';
import type { InvoiceStatus } from '../../types/database';

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({ totalRevenue: 0, invoiceCount: 0, pendingCount: 0, paidCount: 0, overdueCount: 0, draftCount: 0 });
  const [recentInvoices, setRecentInvoices] = useState<Array<Record<string, unknown>>>([]);
  const [topCustomers, setTopCustomers] = useState<Array<{ id: string; name: string; revenue: number; invoiceCount: number }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const load = async () => {
      try {
        const [dashboardStats, recent, top] = await Promise.all([
          fetchDashboardStats(user.id),
          fetchRecentInvoices(user.id),
          fetchTopCustomers(user.id),
        ]);
        setStats(dashboardStats);
        setRecentInvoices(recent);
        setTopCustomers(top);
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
        <div className="text-[#9CA3AF] text-center py-20">Loading dashboard...</div>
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        <StatCard label="Total Revenue" value={`${symbol}${stats.totalRevenue.toLocaleString()}`} icon="💰" accent="text-[#10B981]" />
        <StatCard label="Total Invoices" value={stats.invoiceCount} icon="🧾" />
        <StatCard label="Pending" value={stats.pendingCount} icon="⏳" accent="text-yellow-400" />
        <StatCard label="Paid" value={stats.paidCount} icon="✅" accent="text-[#10B981]" />
        <StatCard label="Overdue" value={stats.overdueCount} icon="⚠️" accent="text-red-400" />
        <StatCard label="Drafts" value={stats.draftCount} icon="📝" />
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
          <h2 className="text-white font-bold mb-4">Recent Invoices</h2>
          {recentInvoices.length === 0 ? (
            <EmptyState
              title="No invoices yet"
              description="Create your first invoice to see it here."
              action={
                <Link to="/invoice" className="bg-[#3B82F6] text-white rounded-lg px-4 py-2 text-sm font-medium">
                  Create Invoice
                </Link>
              }
            />
          ) : (
            <div className="space-y-3">
              {recentInvoices.map((inv) => (
                <Link
                  key={inv.id as string}
                  to={`/invoices/${inv.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-[#1F2937] transition-colors"
                >
                  <div>
                    <p className="text-white font-medium text-sm">{inv.invoice_number as string}</p>
                    <p className="text-[#9CA3AF] text-xs">
                      {(inv.customers as { name: string } | null)?.name || 'No client'}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-white text-sm font-medium">
                      {symbol}{Number(inv.total).toLocaleString()}
                    </span>
                    <StatusBadge status={inv.status as InvoiceStatus} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
          <h2 className="text-white font-bold mb-4">Top Customers</h2>
          {topCustomers.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No customer data yet.</p>
          ) : (
            <div className="space-y-3">
              {topCustomers.map((customer, i) => (
                <Link
                  key={customer.id}
                  to={`/customers/${customer.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-[#1F2937] transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-[#9CA3AF] text-sm font-bold">#{i + 1}</span>
                    <span className="text-white font-medium text-sm">{customer.name}</span>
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
    </AppLayout>
  );
};

export default DashboardPage;
