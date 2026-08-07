import { supabase } from './supabase';
import type { Customer } from '../types/database';

export const fetchCustomers = async (userId: string, search?: string): Promise<Customer[]> => {
  let query = supabase
    .from('customers')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (search?.trim()) {
    query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
  }

  const { data, error } = await query;

  if (error) {
    console.error('fetchCustomers supabase error:', error);
    throw error;
  }

  return data ?? [];
};

export const fetchCustomerById = async (
  id: string,
  userId: string
): Promise<Customer | null> => {
  const { data, error } = await supabase
    .from('customers')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (error) {
    console.error('fetchCustomerById supabase error:', error);
    return null;
  }

  return data;
};

export const createCustomer = async (
  customer: Omit<Customer, 'id' | 'user_id' | 'created_at' | 'updated_at'>,
  userId?: string
) => {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  const resolvedUserId = userId || userData.user?.id;

  if (userError || !resolvedUserId) {
    throw new Error(userError?.message || 'No authenticated user.');
  }

  const payload = {
    ...customer,
    user_id: resolvedUserId,
  };

  const { data, error } = await supabase
    .from('customers')
    .insert(payload)
    .select()
    .single();

  if (error) {
    console.error('createCustomer supabase error:', error);
    throw error;
  }

  return data;
};

export const updateCustomer = async (
  id: string,
  customer: Partial<Omit<Customer, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
) => {
  const { data, error } = await supabase
    .from('customers')
    .update(customer)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('updateCustomer supabase error:', error);
    throw error;
  }

  return data;
};

export const deleteCustomer = async (id: string) => {
  const { error } = await supabase
    .from('customers')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('deleteCustomer supabase error:', error);
    throw error;
  }
};

export const fetchCustomerInvoices = async (
  customerId: string,
  userId: string
) => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, invoice_items(*)')
    .eq('customer_id', customerId)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data ?? [];
};

export const fetchCustomerStats = async (
  customerId: string,
  userId: string
) => {
  const invoices = await fetchCustomerInvoices(customerId, userId);

  const totalRevenue = invoices
    .filter((invoice) => invoice.status === 'paid')
    .reduce((sum, invoice) => sum + Number(invoice.total), 0);

  const lastInvoiceDate =
    invoices.length > 0
      ? invoices.reduce((latest, invoice) =>
          new Date(invoice.created_at) > new Date(latest.created_at)
            ? invoice
            : latest
        ).created_at
      : null;

  return {
    invoiceCount: invoices.length,
    totalRevenue,
    invoices,
    lastInvoiceDate,
  };
};