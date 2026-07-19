import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { buttonPrimaryClass, surfaceCardClass } from '../../components/ui/formStyles';
import { fetchInvoices, deleteInvoice, duplicateInvoice } from '../../lib/invoices';
import type { InvoiceStatus, InvoiceWithRelations } from '../../types/database';

const STATUS_FILTERS: { value: InvoiceStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
];

const InvoicesListPage: React.FC = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<InvoiceWithRelations[]>([]);
  const [filter, setFilter] = useState<InvoiceStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);

  const loadInvoices = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await fetchInvoices(user.id, filter === 'all' ? undefined : filter);
      setInvoices(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, [user, filter]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this invoice?')) return;
    await deleteInvoice(id);
    loadInvoices();
  };

  const handleDuplicate = async (id: string) => {
    if (!user) return;
    const newId = await duplicateInvoice(user.id, id);
    window.location.href = `/invoices/${newId}`;
  };

  return (
    <AppLayout
      title="Invoices"
      actions={
        <Link to="/invoice" className={`${buttonPrimaryClass} w-auto px-4 py-2.5`}>
          + New Invoice
        </Link>
      }
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`min-h-[42px] px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
              filter === f.value
                ? 'bg-[#3B82F6] text-white'
                : 'border border-[#374151] text-[#9CA3AF] hover:text-white hover:border-[#3B82F6]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-[#9CA3AF] text-center py-20">Loading invoices...</div>
      ) : invoices.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description={filter === 'all' ? 'Create your first invoice to get started.' : `No ${filter} invoices.`}
          action={
            <Link to="/invoice" className="bg-[#3B82F6] text-white rounded-lg px-4 py-2 text-sm font-medium">
              Create Invoice
            </Link>
          }
        />
      ) : (
        <div className={`${surfaceCardClass} overflow-hidden`}>
          <div className="hidden sm:grid sm:grid-cols-12 gap-4 px-6 py-3 border-b border-[#1F2937] text-xs font-medium text-[#9CA3AF] uppercase tracking-wider">
            <div className="col-span-3">Invoice #</div>
            <div className="col-span-3">Client</div>
            <div className="col-span-2">Amount</div>
            <div className="col-span-2">Status</div>
            <div className="col-span-2 text-right">Actions</div>
          </div>
          {invoices.map((inv) => (
            <div key={inv.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 px-6 py-4 border-b border-[#1F2937] last:border-0 hover:bg-[#1F2937]/50 transition-colors items-center">
              <div className="col-span-3">
                <Link to={`/invoices/${inv.id}`} className="text-white font-medium hover:text-[#3B82F6] transition-colors">
                  {inv.invoice_number}
                </Link>
                <p className="text-[#9CA3AF] text-xs sm:hidden">{inv.due_date || 'No due date'}</p>
              </div>
              <div className="col-span-3 text-[#9CA3AF] text-sm">
                {inv.customers?.name || '—'}
              </div>
              <div className="col-span-2 text-white font-medium text-sm">
                {inv.currency === 'USD' ? '$' : '₦'}{Number(inv.total).toLocaleString()}
              </div>
              <div className="col-span-2">
                <StatusBadge status={inv.status} />
              </div>
              <div className="col-span-2 flex justify-end gap-2">
                <Link to={`/invoices/${inv.id}`} className="text-[#3B82F6] hover:underline text-sm">Edit</Link>
                <button onClick={() => handleDuplicate(inv.id)} className="text-[#9CA3AF] hover:text-white text-sm">Copy</button>
                <button onClick={() => handleDelete(inv.id)} className="text-red-400 hover:text-red-300 text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default InvoicesListPage;
