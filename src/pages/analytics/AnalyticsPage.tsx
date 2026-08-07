import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import StatCard from '../../components/ui/StatCard';
import BarChart from '../../components/analytics/BarChart';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../contexts/AuthContext';
import { fetchAnalytics } from '../../lib/analytics';
import type { AnalyticsData } from '../../types/database';
import { surfaceCardClass } from '../../components/ui/formStyles';

const AnalyticsPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(null);

    fetchAnalytics(user.id)
      .then((result) => {
        if (isMounted) setData(result);
      })
      .catch((err) => {
        console.error('Analytics fetch error:', err);
        if (isMounted) setError(import.meta.env.DEV ? String(err.message || err) : 'We could not load analytics right now.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [user]);

  if (loading) {
    return (
      <AppLayout title="Analytics">
        <div className="animate-pulse space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-24 rounded-2xl border border-[#1F2937] bg-[#111827]/80" />
            ))}
          </div>
        </div>
      </AppLayout>
    );
  }

  if (error || !data) {
    return (
      <AppLayout title="Analytics">
        <div className="rounded-2xl border border-[#1F2937] bg-[#111827]/80 p-8 text-center text-[#9CA3AF]">
          <p className="text-lg font-semibold text-white">No analytics available yet</p>
          <p className="mt-2">{error ?? 'Create a few invoices to unlock reporting and trends.'}</p>
        </div>
      </AppLayout>
    );
  }

  const monthLabels = data.monthlyRevenue.map((m) => {
    const [year, month] = m.month.split('-');
    return new Date(Number(year), Number(month) - 1).toLocaleDateString('en', { month: 'short', year: '2-digit' });
  });

  return (
    <AppLayout title="Analytics">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">
        <StatCard label="Total Invoices" value={data.totalInvoices} icon="🧾" />
        <StatCard label="Outstanding" value={`₦${Math.round(data.outstandingAmount).toLocaleString()}`} icon="⏳" accent="text-amber-400" />
        <StatCard label="Monthly Income" value={`₦${Math.round(data.monthlyIncome).toLocaleString()}`} icon="💸" accent="text-[#10B981]" />
        <StatCard label="Avg Invoice Value" value={`₦${Math.round(data.averageInvoiceValue).toLocaleString()}`} icon="📊" accent="text-[#3B82F6]" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className={`${surfaceCardClass} p-6`}>
          <h2 className="text-white font-bold mb-6">Revenue Over Time</h2>
          {data.monthlyRevenue.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No revenue data yet.</p>
          ) : (
            <BarChart data={data.monthlyRevenue.map((m, i) => ({ label: monthLabels[i], value: m.revenue }))} color="#10B981" formatValue={(v) => `₦${v.toLocaleString()}`} />
          )}
        </div>

        <div className={`${surfaceCardClass} p-6`}>
          <h2 className="text-white font-bold mb-6">Invoice Volume</h2>
          {data.monthlyRevenue.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No trend data yet.</p>
          ) : (
            <BarChart data={data.monthlyRevenue.map((m, i) => ({ label: monthLabels[i], value: m.count }))} color="#3B82F6" />
          )}
        </div>

        <div className={`${surfaceCardClass} p-6`}>
          <h2 className="text-white font-bold mb-6">Outstanding Payments</h2>
          <div className="space-y-3">
            {data.statusStats.filter((stat) => stat.status === 'pending' || stat.status === 'overdue').map((stat) => (
              <div key={stat.status} className="flex items-center justify-between rounded-xl border border-[#1F2937] bg-[#0B1220] px-3 py-3">
                <StatusBadge status={stat.status} />
                <span className="text-white font-medium">{stat.count}</span>
              </div>
            ))}
            {data.statusStats.filter((stat) => stat.status === 'pending' || stat.status === 'overdue').length === 0 && (
              <p className="text-sm text-[#9CA3AF]">Everything is looking current.</p>
            )}
          </div>
        </div>

        <div className={`${surfaceCardClass} p-6`}>
          <h2 className="text-white font-bold mb-6">Top Customers</h2>
          {data.topCustomers.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No customer data yet.</p>
          ) : (
            <div className="space-y-3">
              {data.topCustomers.map((customer, index) => (
                <div key={customer.id} className="flex items-center justify-between rounded-xl border border-[#1F2937] bg-[#0B1220] px-3 py-3">
                  <div>
                    <p className="text-white font-medium">{index + 1}. {customer.full_name}</p>
                    <p className="text-[#9CA3AF] text-xs">{customer.invoiceCount} invoices</p>
                  </div>
                  <span className="text-[#10B981] font-semibold">₦{customer.revenue.toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className={`${surfaceCardClass} p-6 lg:col-span-2`}>
          <h2 className="text-white font-bold mb-6">Most Common Services</h2>
          {data.topServices.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No service history yet.</p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2">
              {data.topServices.map((service) => (
                <div key={service.service} className="rounded-xl border border-[#1F2937] bg-[#0B1220] p-4">
                  <p className="text-white font-medium">{service.service}</p>
                  <p className="mt-1 text-sm text-[#9CA3AF]">{service.count} invoices • ₦{service.revenue.toLocaleString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

export default AnalyticsPage;
