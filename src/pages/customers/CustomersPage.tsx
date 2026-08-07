import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import EmptyState from '../../components/ui/EmptyState';
import { buttonPrimaryClass, inputClass, surfaceCardClass } from '../../components/ui/formStyles';
import { useAuth } from '../../contexts/AuthContext';
import { createCustomer, deleteCustomer, fetchCustomers, updateCustomer } from '../../lib/customers';
import { supabase } from '../../lib/supabase';
import type { Customer } from '../../types/database';

const CustomersPage: React.FC = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ full_name: '', email: '', phone: '', address: '' });
  const [message, setMessage] = useState('');
  const [messageTone, setMessageTone] = useState<'success' | 'error'>('success');

  const loadCustomers = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const data = await fetchCustomers(user.id, search);
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadCustomers, 300);
    return () => clearTimeout(timer);
  }, [user, search]);

  const resetForm = () => {
    setFormData({ full_name: '', email: '', phone: '', address: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmedName = formData.full_name.trim();
    if (!trimmedName) {
      setMessage('Please enter a customer name.');
      setMessageTone('error');
      return;
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setMessage('Please enter a valid email address.');
      setMessageTone('error');
      return;
    }

    try {
      let authUserId = user?.id;
      if (!authUserId) {
        const { data: userData, error: userError } = await supabase.auth.getUser();
        authUserId = userData.user?.id;
        if (userError || !authUserId) {
          throw new Error(userError?.message || 'No authenticated user is available.');
        }
      }

      if (editingId) {
        await updateCustomer(editingId, { ...formData, full_name: trimmedName });
        setMessage('Customer updated successfully.');
      } else {
        await createCustomer({ ...formData, full_name: trimmedName }, authUserId);
        setMessage('Customer added successfully.');
      }
      resetForm();
      await loadCustomers();
      setMessageTone('success');
    } catch (err) {
      console.error('Customer save error:', err);
      setMessage(import.meta.env.DEV ? String((err as any)?.message || err) : 'Unable to save customer right now.');
      setMessageTone('error');
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingId(customer.id);
    setFormData({
      full_name: customer.full_name || '',
      email: customer.email || '',
      phone: customer.phone || '',
      address: customer.address || '',
    });
    setShowForm(true);
    setMessage('');
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm('Delete this customer?');
    if (!confirmed) return;
    try {
      await deleteCustomer(id);
      setMessage('Customer removed.');
      setMessageTone('success');
      await loadCustomers();
    } catch (err) {
      console.error(err);
      setMessage('Unable to delete customer right now.');
      setMessageTone('error');
    }
  };

  return (
    <AppLayout
      title="Customers"
      actions={
        <button onClick={() => setShowForm(!showForm)} className={`${buttonPrimaryClass} w-auto px-4 py-2.5`}>
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      }
    >
      {message && (
        <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${messageTone === 'success' ? 'border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]' : 'border-red-400/30 bg-red-500/10 text-red-400'}`}>
          {message}
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit} className={`${surfaceCardClass} p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4`}>
          <input type="text" placeholder="Full Name *" required value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} className={inputClass} />
          <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputClass} />
          <input type="text" placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={inputClass} />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className={inputClass} />
          <div className="sm:col-span-2 flex flex-wrap gap-3">
            <button type="submit" className={`${buttonPrimaryClass} w-auto px-6 py-2.5 bg-[#10B981] hover:bg-[#059669]`}>
              {editingId ? 'Update Customer' : 'Save Customer'}
            </button>
            <button type="button" onClick={resetForm} className={`${buttonPrimaryClass} w-auto px-6 py-2.5 bg-transparent border border-[#374151] hover:bg-[#1F2937]`}>
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mb-6">
        <input type="text" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} className={inputClass} />
      </div>

      {loading ? (
        <div className="animate-pulse space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-16 rounded-2xl border border-[#1F2937] bg-[#111827]/70" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <EmptyState title="No customers yet" description="Add your first customer to start tracking client relationships." action={<button onClick={() => setShowForm(true)} className="bg-[#3B82F6] text-white rounded-lg px-4 py-2 text-sm font-medium">Add Customer</button>} />
      ) : (
        <div className={`${surfaceCardClass} overflow-hidden`}>
          {customers.map((customer) => (
            <div key={customer.id} className="flex flex-col gap-3 border-b border-[#1F2937] px-6 py-4 last:border-0 hover:bg-[#1F2937]/50 transition-colors sm:flex-row sm:items-center sm:justify-between">
              <Link to={`/customers/${customer.id}`} className="flex-1">
                <p className="text-white font-medium">{customer.full_name}</p>
                <p className="text-[#9CA3AF] text-sm">{customer.email || 'No email'}</p>
              </Link>
              <div className="flex items-center gap-3">
                <button onClick={() => handleEdit(customer)} className="text-[#3B82F6] hover:underline text-sm">Edit</button>
                <Link to={`/customers/${customer.id}`} className="text-[#3B82F6] hover:underline text-sm">View</Link>
                <button onClick={() => handleDelete(customer.id)} className="text-red-400 hover:text-red-300 text-sm">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppLayout>
  );
};

export default CustomersPage;
