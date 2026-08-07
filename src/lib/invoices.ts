import { supabase } from './supabase';
import type { InvoiceData } from '../types/invoice';
import type { InvoiceStatus, InvoiceTemplate, InvoiceWithRelations, Profile } from '../types/database';
import {
  calculateInvoiceTotals,
  dbStatusToPaymentStatus,
  paymentStatusToDbStatus,
  resolveInvoiceStatus,
} from './invoiceUtils';

export const invoiceRowToData = (
  invoice: InvoiceWithRelations,
  profile?: Profile | null
): InvoiceData => {
  const customer = invoice.customers;
  const status = resolveInvoiceStatus(invoice.status, invoice.due_date);

  return {
    businessName: profile?.business_name || profile?.full_name || '',
    businessEmail: profile?.business_email || profile?.email || '',
    businessAddress: profile?.business_address || '',
    businessPhone: profile?.business_phone || '',
    businessLogo: profile?.business_logo || '',
    clientName: customer?.full_name || '',
    clientEmail: customer?.email || '',
    clientAddress: customer?.address || '',
    invoiceNumber: invoice.invoice_number,
    invoiceDate: invoice.invoice_date || '',
    dueDate: invoice.due_date || '',
    notes: invoice.notes || '',
    bankName: profile?.bank_name || '',
    accountNumber: profile?.account_number || '',
    accountName: profile?.account_name || '',
    paymentStatus: dbStatusToPaymentStatus(status),
    taxRate: Number(invoice.tax_rate) || 0,
    currency: invoice.currency,
    items: (invoice.invoice_items || []).map((item) => ({
      id: item.id,
      description: item.description,
      quantity: Number(item.quantity),
      rate: Number(item.price),
      amount: Number(item.amount),
    })),
  };
};

export const fetchProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).single();
  if (error) return null;
  return data;
};

export const updateProfileFromInvoice = async (userId: string, invoiceData: InvoiceData) => {
  await supabase.from('profiles').upsert({
    id: userId,
    business_name: invoiceData.businessName,
    business_email: invoiceData.businessEmail,
    business_address: invoiceData.businessAddress,
    business_phone: invoiceData.businessPhone,
    business_logo: invoiceData.businessLogo,
    bank_name: invoiceData.bankName,
    account_number: invoiceData.accountNumber,
    account_name: invoiceData.accountName,
  });
};

export const upsertCustomerFromInvoice = async (userId: string, invoiceData: InvoiceData, existingCustomerId?: string | null) => {
  if (!invoiceData.clientName.trim()) return existingCustomerId ?? null;

  if (existingCustomerId) {
    await supabase.from('customers').update({
      full_name: invoiceData.clientName,
      email: invoiceData.clientEmail,
      address: invoiceData.clientAddress,
    }).eq('id', existingCustomerId);
    return existingCustomerId;
  }

  const { data } = await supabase.from('customers').insert({
    user_id: userId,
    full_name: invoiceData.clientName,
    email: invoiceData.clientEmail,
    address: invoiceData.clientAddress,
  }).select().single();

  return data?.id ?? null;
};

export const fetchInvoices = async (userId: string, statusFilter?: InvoiceStatus) => {
  let query = supabase
    .from('invoices')
    .select('*, customers(*), invoice_items(*)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (statusFilter) {
    query = query.eq('status', statusFilter);
  }

  const { data, error } = await query;
  if (error) throw error;

  return (data as InvoiceWithRelations[]).map((inv) => ({
    ...inv,
    status: resolveInvoiceStatus(inv.status, inv.due_date),
  }));
};

export const fetchInvoiceById = async (id: string, userId: string) => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, customers(*), invoice_items(*)')
    .eq('id', id)
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return {
    ...(data as InvoiceWithRelations),
    status: resolveInvoiceStatus(data.status, data.due_date),
  };
};

export const fetchInvoiceByShareToken = async (token: string) => {
  const { data, error } = await supabase
    .from('invoices')
    .select('*, customers(*), invoice_items(*)')
    .eq('share_token', token)
    .single();

  if (error) throw error;
  return data as InvoiceWithRelations;
};

export const saveInvoice = async (
  userId: string,
  invoiceData: InvoiceData,
  options: {
    invoiceId?: string;
    status?: InvoiceStatus;
    template?: InvoiceTemplate;
    customerId?: string | null;
  } = {}
) => {
  const { subtotal, tax, total } = calculateInvoiceTotals(invoiceData);
  const status = options.status ?? (invoiceData.paymentStatus === 'PAID' ? 'paid' : 'pending');

  await updateProfileFromInvoice(userId, invoiceData);
  const customerId = await upsertCustomerFromInvoice(userId, invoiceData, options.customerId);

  const invoicePayload = {
    user_id: userId,
    customer_id: customerId,
    invoice_number: invoiceData.invoiceNumber,
    status: paymentStatusToDbStatus(invoiceData.paymentStatus) === 'paid' ? 'paid' : status,
    subtotal,
    tax,
    total,
    tax_rate: invoiceData.taxRate,
    currency: invoiceData.currency,
    invoice_date: invoiceData.invoiceDate || null,
    due_date: invoiceData.dueDate || null,
    notes: invoiceData.notes,
    template: options.template ?? 'classic',
    paid_at: invoiceData.paymentStatus === 'PAID' ? new Date().toISOString() : null,
  };

  let invoiceId = options.invoiceId;

  if (invoiceId) {
    const { error } = await supabase.from('invoices').update(invoicePayload).eq('id', invoiceId);
    if (error) throw error;
    await supabase.from('invoice_items').delete().eq('invoice_id', invoiceId);
  } else {
    const { data, error } = await supabase.from('invoices').insert(invoicePayload).select().single();
    if (error) throw error;
    invoiceId = data.id;
  }

  const items = invoiceData.items.map((item) => ({
    invoice_id: invoiceId!,
    description: item.description,
    quantity: item.quantity,
    price: item.rate,
    amount: item.amount,
  }));

  const { error: itemsError } = await supabase.from('invoice_items').insert(items);
  if (itemsError) throw itemsError;

  return invoiceId!;
};

export const saveDraftInvoice = async (
  userId: string,
  invoiceData: InvoiceData,
  options: {
    invoiceId?: string;
    template?: InvoiceTemplate;
    customerId?: string | null;
  } = {}
) => {
  return saveInvoice(userId, invoiceData, { ...options, status: 'draft' });
};

export const deleteInvoice = async (id: string) => {
  const { error } = await supabase.from('invoices').delete().eq('id', id);
  if (error) throw error;
};

export const duplicateInvoice = async (userId: string, invoiceId: string) => {
  const original = await fetchInvoiceById(invoiceId, userId);
  const profile = await fetchProfile(userId);
  const invoiceData = invoiceRowToData(original, profile);

  return saveInvoice(userId, {
    ...invoiceData,
    invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
    paymentStatus: 'UNPAID',
  }, {
    status: 'draft',
    template: original.template,
    customerId: original.customer_id,
  });
};

export const markInvoicePaid = async (invoiceId: string, paymentReference?: string, provider?: 'paystack' | 'flutterwave') => {
  const { error } = await supabase.from('invoices').update({
    status: 'paid',
    paid_at: new Date().toISOString(),
    payment_reference: paymentReference ?? null,
    payment_provider: provider ?? null,
  }).eq('id', invoiceId);

  if (error) throw error;
};

export const getShareUrl = (shareToken: string) => {
  const baseUrl = import.meta.env.VITE_APP_URL || window.location.origin;
  return `${baseUrl}/share/${shareToken}`;
};
