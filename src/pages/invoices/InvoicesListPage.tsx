import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import StatusBadge from '../../components/ui/StatusBadge';
import EmptyState from '../../components/ui/EmptyState';
import { useAuth } from '../../contexts/AuthContext';
import { buttonPrimaryClass, inputClass, surfaceCardClass } from '../../components/ui/formStyles';
import { fetchInvoices, deleteInvoice, duplicateInvoice, markInvoicePaid } from '../../lib/invoices';
import type { InvoiceStatus, InvoiceWithRelations } from '../../types/database';

const STATUS_FILTERS: { value: InvoiceStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'pending', label: 'Pending' },
  { value: 'paid', label: 'Paid' },
  { value: 'overdue', label: 'Overdue' },
];

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'amount', label: 'Amount' },
] as const;

type SortOption = (typeof SORT_OPTIONS)[number]['value'];

const InvoicesListPage: React.FC = () => {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<InvoiceWithRelations[]>([]);
  const [filter, setFilter] = useState<InvoiceStatus | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState('');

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

  const filteredInvoices = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    const result = invoices.filter((invoice) => {
      const matchesSearch = !searchTerm || invoice.invoice_number.toLowerCase().includes(searchTerm) || invoice.customers?.full_name?.toLowerCase().includes(searchTerm) || invoice.notes?.toLowerCase().includes(searchTerm);
      return matchesSearch;
    });

    return result.sort((a, b) => {
      if (sortBy === 'amount') {
        return Number(b.total) - Number(a.total);
      }
      if (sortBy === 'oldest') {
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      }
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [invoices, search, sortBy]);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this invoice? This action cannot be undone.');
    if (!confirmed) return;
    await deleteInvoice(id);
    setActionMessage('Invoice deleted.');
    loadInvoices();
  };

  const handleDuplicate = async (id: string) => {
    if (!user) return;
    const newId = await duplicateInvoice(user.id, id);
    setActionMessage('Invoice duplicated as a draft.');
    window.location.href = `/invoices/${newId}`;
  };

  const handleMarkPaid = async (id: string) => {
    await markInvoicePaid(id);
    setActionMessage('Invoice marked as paid.');
    loadInvoices();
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
      {actionMessage && (
        <div className="mb-4 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 px-4 py-3 text-sm text-[#10B981]">
          {actionMessage}
        </div>
      )}

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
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
        <div className="flex flex-col gap-2 sm:flex-row">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search invoices..." className={`${inputClass} max-w-[240px]`} />
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as SortOption)} className={`${inputClass} max-w-[160px]`}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-16 rounded-2xl border border-[#1F2937] bg-[#111827]/70" />
          ))}
        </div>
      ) : filteredInvoices.length === 0 ? (
        <EmptyState
          title="No invoices found"
          description={filter === 'all' ? 'Create your first invoice to get started.' : `No ${filter} invoices match your current view.`}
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
          {filteredInvoices.map((inv) => (
            <div key={inv.id} className="grid grid-cols-1 gap-3 border-b border-[#1F2937] px-4 py-4 last:border-0 hover:bg-[#1F2937]/50 transition-colors sm:grid-cols-12 sm:gap-4 sm:px-6">
              <div className="sm:col-span-3">
                <Link to={`/invoices/${inv.id}`} className="text-white font-medium hover:text-[#3B82F6] transition-colors">
                  {inv.invoice_number}
                </Link>
                <p className="text-[#9CA3AF] text-xs">{inv.due_date || 'No due date'}</p>
              </div>
              <div className="sm:col-span-3 text-[#9CA3AF] text-sm">
                {inv.customers?.full_name || '—'}
              </div>
              <div className="sm:col-span-2 text-white font-medium text-sm">
                {inv.currency === 'USD' ? '$' : '₦'}{Number(inv.total).toLocaleString()}
              </div>
              <div className="sm:col-span-2">
                <StatusBadge status={inv.status} />
              </div>
              <div className="sm:col-span-2 flex flex-wrap justify-start gap-2 sm:justify-end">
                <Link to={`/invoices/${inv.id}`} className="text-[#3B82F6] hover:underline text-sm">Edit</Link>
                {inv.status !== 'paid' && (
                  <button onClick={() => handleMarkPaid(inv.id)} className="text-[#10B981] hover:text-[#34D399] text-sm">Pay</button>
                )}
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
