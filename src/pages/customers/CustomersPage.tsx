import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import EmptyState from '../../components/ui/EmptyState';
import { inputClass } from '../../components/ui/formStyles';
import { useAuth } from '../../contexts/AuthContext';
import { fetchCustomers, deleteCustomer } from '../../lib/customers';
import type { Customer } from '../../types/database';

const CustomersPage: React.FC = () => {
  const { user } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '' });

  const loadCustomers = async () => {
    if (!user) return;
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

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    const { createCustomer } = await import('../../lib/customers');
    await createCustomer(user.id, formData);
    setFormData({ name: '', email: '', phone: '', address: '' });
    setShowForm(false);
    loadCustomers();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this customer?')) return;
    await deleteCustomer(id);
    loadCustomers();
  };

  return (
    <AppLayout
      title="Customers"
      actions={
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors"
        >
          {showForm ? 'Cancel' : '+ Add Customer'}
        </button>
      }
    >
      {showForm && (
        <form onSubmit={handleCreate} className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input type="text" placeholder="Name *" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className={inputClass} />
          <input type="email" placeholder="Email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className={inputClass} />
          <input type="text" placeholder="Phone" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className={inputClass} />
          <input type="text" placeholder="Address" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} className={inputClass} />
          <div className="sm:col-span-2">
            <button type="submit" className="bg-[#10B981] hover:bg-[#059669] text-white rounded-lg px-6 py-2 text-sm font-medium transition-colors">
              Save Customer
            </button>
          </div>
        </form>
      )}

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search customers..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={inputClass}
        />
      </div>

      {loading ? (
        <div className="text-[#9CA3AF] text-center py-20">Loading customers...</div>
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers yet"
          description="Add your first customer to start tracking client relationships."
          action={
            <button onClick={() => setShowForm(true)} className="bg-[#3B82F6] text-white rounded-lg px-4 py-2 text-sm font-medium">
              Add Customer
            </button>
          }
        />
      ) : (
        <div className="bg-[#111827] border border-[#1F2937] rounded-xl overflow-hidden">
          {customers.map((customer) => (
            <div key={customer.id} className="flex items-center justify-between px-6 py-4 border-b border-[#1F2937] last:border-0 hover:bg-[#1F2937]/50 transition-colors">
              <Link to={`/customers/${customer.id}`} className="flex-1">
                <p className="text-white font-medium">{customer.name}</p>
                <p className="text-[#9CA3AF] text-sm">{customer.email || 'No email'}</p>
              </Link>
              <div className="flex items-center gap-3">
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
