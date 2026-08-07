import type { InvoiceData } from '../types/invoice';
import type { InvoiceStatus, InvoiceTemplate } from '../types/database';

export const createDefaultInvoiceData = (overrides?: Partial<InvoiceData>): InvoiceData => ({
  businessName: '',
  businessEmail: '',
  businessAddress: '',
  businessPhone: '',
  businessLogo: '',
  clientName: '',
  clientEmail: '',
  clientAddress: '',
  invoiceNumber: `INV-${String(Date.now()).slice(-6)}`,
  invoiceDate: new Date().toISOString().split('T')[0],
  dueDate: '',
  notes: '',
  bankName: '',
  accountNumber: '',
  accountName: '',
  paymentStatus: 'UNPAID',
  taxRate: 0,
  currency: 'NGN',
  items: [{ id: crypto.randomUUID(), description: '', quantity: 1, rate: 0, amount: 0 }],
  ...overrides,
});

export const getCurrencySymbol = (currency?: string) => {
  switch ((currency || 'NGN').toUpperCase()) {
    case 'USD':
      return '$';
    case 'EUR':
      return '€';
    case 'GBP':
      return '£';
    default:
      return '₦';
  }
};

export const calculateInvoiceTotals = (invoiceData: InvoiceData) => {
  const subtotal = invoiceData.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const tax = (subtotal * (Number(invoiceData.taxRate) || 0)) / 100;
  const total = subtotal + tax;
  return { subtotal, tax, total };
};

export const paymentStatusToDbStatus = (paymentStatus: InvoiceData['paymentStatus']): InvoiceStatus => {
  return paymentStatus === 'PAID' ? 'paid' : 'pending';
};

export const dbStatusToPaymentStatus = (status: InvoiceStatus): InvoiceData['paymentStatus'] => {
  return status === 'paid' ? 'PAID' : 'UNPAID';
};

export const resolveInvoiceStatus = (
  status: InvoiceStatus,
  dueDate: string | null
): InvoiceStatus => {
  if (status === 'pending' && dueDate && new Date(dueDate) < new Date(new Date().toDateString())) {
    return 'overdue';
  }
  return status;
};

export const STATUS_LABELS: Record<InvoiceStatus, string> = {
  draft: 'Draft',
  pending: 'Pending',
  paid: 'Paid',
  overdue: 'Overdue',
};

export const STATUS_COLORS: Record<InvoiceStatus, string> = {
  draft: 'bg-gray-100 text-gray-600 border-gray-300',
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  paid: 'bg-green-100 text-green-600 border-green-300',
  overdue: 'bg-red-100 text-red-500 border-red-300',
};

export const TEMPLATE_OPTIONS: { value: InvoiceTemplate; label: string }[] = [
  { value: 'classic', label: 'Classic' },
  { value: 'modern', label: 'Modern' },
  { value: 'minimal', label: 'Minimal' },
];
