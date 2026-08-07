export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface InvoiceData {
  businessName: string;
  businessEmail: string;
  businessAddress: string;
  businessPhone: string;
  businessLogo: string;
  clientName: string;
  clientEmail: string;
  clientAddress: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  notes: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  paymentStatus: 'PAID' | 'UNPAID';
  taxRate: number;
  currency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  items: InvoiceItem[];
}
