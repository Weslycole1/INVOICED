import React, { useEffect, useState } from 'react';
import AppLayout from '../../components/layout/AppLayout';
import StatCard from '../../components/ui/StatCard';
import BarChart from '../../components/analytics/BarChart';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../contexts/AuthContext';
import { fetchAnalytics } from '../../lib/analytics';
import type { AnalyticsData } from '../../types/database';

const AnalyticsPage: React.FC = () => {
  const { user } = useAuth();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    fetchAnalytics(user.id)
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user]);

  if (loading || !data) {
    return <AppLayout title="Analytics"><div className="text-[#9CA3AF] text-center py-20">Loading analytics...</div></AppLayout>;
  }

  const monthLabels = data.monthlyRevenue.map((m) => {
    const [year, month] = m.month.split('-');
    return new Date(Number(year), Number(month) - 1).toLocaleDateString('en', { month: 'short', year: '2-digit' });
  });

  return (
    <AppLayout title="Analytics">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        <StatCard label="Total Invoices" value={data.totalInvoices} icon="🧾" />
        <StatCard label="Avg Invoice Value" value={`₦${Math.round(data.averageInvoiceValue).toLocaleString()}`} icon="📊" accent="text-[#10B981]" />
        <StatCard
          label="Top Currency"
          value={data.currencyStats.sort((a, b) => b.count - a.count)[0]?.currency || '—'}
          icon="💱"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
          <h2 className="text-white font-bold mb-6">Monthly Revenue</h2>
          {data.monthlyRevenue.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No revenue data yet.</p>
          ) : (
            <BarChart
              data={data.monthlyRevenue.map((m, i) => ({
                label: monthLabels[i],
                value: m.revenue,
              }))}
              color="#10B981"
              formatValue={(v) => `₦${v.toLocaleString()}`}
            />
          )}
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
          <h2 className="text-white font-bold mb-6">Invoice Trends</h2>
          {data.monthlyRevenue.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No trend data yet.</p>
          ) : (
            <BarChart
              data={data.monthlyRevenue.map((m, i) => ({
                label: monthLabels[i],
                value: m.count,
              }))}
              color="#3B82F6"
            />
          )}
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
          <h2 className="text-white font-bold mb-6">Payment Status</h2>
          <div className="space-y-3">
            {data.statusStats.map((stat) => (
              <div key={stat.status} className="flex items-center justify-between">
                <StatusBadge status={stat.status} />
                <span className="text-white font-medium">{stat.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
          <h2 className="text-white font-bold mb-6">Top Customers</h2>
          {data.topCustomers.length === 0 ? (
            <p className="text-[#9CA3AF] text-sm text-center py-8">No customer data yet.</p>
          ) : (
            <BarChart
              data={data.topCustomers.map((c) => ({
                label: c.name,
                value: c.revenue,
              }))}
              color="#8B5CF6"
              formatValue={(v) => `₦${v.toLocaleString()}`}
            />
          )}
        </div>

        <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 lg:col-span-2">
          <h2 className="text-white font-bold mb-6">Currency Usage</h2>
          <div className="flex gap-8">
            {data.currencyStats.map((c) => (
              <div key={c.currency} className="text-center">
                <p className="text-3xl font-bold text-white">{c.count}</p>
                <p className="text-[#9CA3AF] text-sm">{c.currency}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default AnalyticsPage;
