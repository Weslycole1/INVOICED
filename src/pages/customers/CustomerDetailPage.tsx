import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import StatusBadge from '../../components/ui/StatusBadge';
import { buttonPrimaryClass, buttonSecondaryClass, inputClass } from '../../components/ui/formStyles';
import { useAuth } from '../../contexts/AuthContext';
import { fetchCustomerById, fetchCustomerStats, updateCustomer } from '../../lib/customers';
import type { Customer, InvoiceStatus } from '../../types/database';

const CustomerDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [stats, setStats] = useState({ invoiceCount: 0, totalRevenue: 0, invoices: [] as Array<Record<string, unknown>> });
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({ full_name: '', email: '', phone: '', address: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !id) return;

    const load = async () => {
      const [cust, custStats] = await Promise.all([
        fetchCustomerById(id, user.id),
        fetchCustomerStats(id, user.id),
      ]);
      if (cust) {
        setCustomer(cust);
        const displayName = cust.full_name || 'Customer';
        setFormData({ full_name: displayName, email: cust.email || '', phone: cust.phone || '', address: cust.address || '' });
      }
      setStats(custStats);
      setLoading(false);
    };

    load();
  }, [user, id]);

  const handleSave = async () => {
    if (!id) return;
    const updated = await updateCustomer(id, formData);
    setCustomer(updated);
    setEditing(false);
  };

  if (loading) {
    return <AppLayout title="Customer"><div className="text-[#9CA3AF] text-center py-20">Loading...</div></AppLayout>;
  }

  if (!customer) {
    return <AppLayout title="Customer"><div className="text-[#9CA3AF] text-center py-20">Customer not found.</div></AppLayout>;
  }

  return (
    <AppLayout
      title={customer.full_name || 'Customer'}
      actions={
        <div className="flex gap-2">
          <button onClick={() => setEditing(!editing)} className={`${buttonSecondaryClass} w-auto px-4 py-2.5`}>
            {editing ? 'Cancel' : 'Edit'}
          </button>
          <Link to="/invoice" className="bg-[#3B82F6] text-white rounded-lg px-4 py-2 text-sm font-medium">
            New Invoice
          </Link>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
            <h2 className="text-white font-bold mb-4">Profile</h2>
            {editing ? (
              <div className="space-y-3">
                <input value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} className={inputClass} />
                <input value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputClass} />
                <input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={inputClass} />
                <input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className={inputClass} />
                <button onClick={handleSave} className={`${buttonPrimaryClass} bg-[#10B981] hover:bg-[#059669]`}>Save</button>
              </div>
            ) : (
              <div className="space-y-2 text-sm">
                <p className="text-[#9CA3AF]">Email: <span className="text-white">{customer.email || '—'}</span></p>
                <p className="text-[#9CA3AF]">Phone: <span className="text-white">{customer.phone || '—'}</span></p>
                <p className="text-[#9CA3AF]">Address: <span className="text-white">{customer.address || '—'}</span></p>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-[#1F2937] grid grid-cols-2 gap-4">
              <div>
                <p className="text-[#9CA3AF] text-xs">Invoices</p>
                <p className="text-white text-xl font-bold">{stats.invoiceCount}</p>
              </div>
              <div>
                <p className="text-[#9CA3AF] text-xs">Revenue</p>
                <p className="text-[#10B981] text-xl font-bold">₦{stats.totalRevenue.toLocaleString()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6">
            <h2 className="text-white font-bold mb-4">Invoice History</h2>
            {stats.invoices.length === 0 ? (
              <p className="text-[#9CA3AF] text-sm text-center py-8">No invoices for this customer.</p>
            ) : (
              <div className="space-y-3">
                {stats.invoices.map((inv) => (
                  <Link
                    key={inv.id as string}
                    to={`/invoices/${inv.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-[#1F2937] transition-colors"
                  >
                    <div>
                      <p className="text-white font-medium text-sm">{inv.invoice_number as string}</p>
                      <p className="text-[#9CA3AF] text-xs">{inv.created_at as string}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-white text-sm">₦{Number(inv.total).toLocaleString()}</span>
                      <StatusBadge status={inv.status as InvoiceStatus} />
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

export default CustomerDetailPage;
