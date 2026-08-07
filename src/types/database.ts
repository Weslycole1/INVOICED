export type InvoiceStatus = 'draft' | 'pending' | 'paid' | 'overdue';
export type PaymentProvider = 'paystack' | 'flutterwave';
export type InvoiceTemplate = 'classic' | 'modern' | 'minimal';

export interface Profile {
  id: string;
  full_name: string | null;
  email: string | null;
  business_name: string | null;
  business_email: string | null;
  business_address: string | null;
  business_phone: string | null;
  business_logo: string | null;
  bank_name: string | null;
  account_number: string | null;
  account_name: string | null;
  created_at: string;
}

export interface Customer {
  id: string;
  user_id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  created_at: string;
  updated_at?: string | null;
}

export interface InvoiceItemRow {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  price: number;
  amount: number;
}

export interface InvoiceRow {
  id: string;
  user_id: string;
  customer_id: string | null;
  invoice_number: string;
  status: InvoiceStatus;
  subtotal: number;
  tax: number;
  total: number;
  tax_rate: number;
  currency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  invoice_date: string | null;
  due_date: string | null;
  notes: string | null;
  template: InvoiceTemplate;
  share_token: string;
  payment_reference: string | null;
  payment_provider: PaymentProvider | null;
  paid_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface InvoiceWithRelations extends InvoiceRow {
  customers: Customer | null;
  invoice_items: InvoiceItemRow[];
}

export interface DashboardStats {
  totalRevenue: number;
  invoiceCount: number;
  pendingCount: number;
  paidCount: number;
  overdueCount: number;
  draftCount: number;
  outstandingAmount: number;
  unpaidCount: number;
  paidPercentage: number;
  monthlyRevenue: MonthlyRevenue[];
}

export interface MonthlyRevenue {
  month: string;
  revenue: number;
  count: number;
}

export interface TopCustomer {
  id: string;
  full_name: string;
  revenue: number;
  invoiceCount: number;
}

export interface ServiceStat {
  service: string;
  count: number;
  revenue: number;
}

export interface AnalyticsData {
  monthlyRevenue: MonthlyRevenue[];
  statusStats: { status: InvoiceStatus; count: number }[];
  topCustomers: TopCustomer[];
  currencyStats: { currency: string; count: number }[];
  averageInvoiceValue: number;
  totalInvoices: number;
  outstandingAmount: number;
  monthlyIncome: number;
  topServices: ServiceStat[];
}
