import React from 'react';
import type { InvoiceData } from '../../types/invoice';

interface InvoicePreviewProps {
  invoiceData: InvoiceData;
}

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoiceData }) => {
  const currencySymbol = invoiceData.currency === 'USD' ? '$' : '₦';

  // Helper for empty strings
  const displayValue = (val?: string) => (val && val.trim() !== '' ? val : '—');

  const hasPaymentDetails = Boolean(
    invoiceData.bankName.trim() ||
    invoiceData.accountNumber.trim() ||
    invoiceData.accountName.trim()
  );

  // Calculates subtotal
  const subtotal = invoiceData.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  
  // Tax
  const taxRate = Number(invoiceData.taxRate) || 0;
  const taxAmount = (subtotal * taxRate) / 100;
  
  // Total
  const total = subtotal + taxAmount;

  // Formats numbers with comma separators and 2 decimal places
  const formatNumber = (num: number) => num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="bg-white text-gray-900 font-sans p-8 sm:p-12 w-full h-full max-w-4xl mx-auto rounded-sm flex flex-col">
      {/* Top Section */}
      <div className="flex flex-col sm:flex-row justify-between items-start mb-10 gap-6 sm:gap-0">
        <div className="flex flex-col gap-1 w-full sm:w-1/2">
          {invoiceData.businessLogo && (
            <img
              src={invoiceData.businessLogo}
              alt="Business logo"
              className="max-h-16 object-contain mb-2"
            />
          )}
          <h1 className="text-3xl font-bold text-gray-900">{displayValue(invoiceData.businessName)}</h1>
          <p className="text-sm text-gray-500 mt-2">{displayValue(invoiceData.businessEmail)}</p>
          <p className="text-sm text-gray-500">{displayValue(invoiceData.businessPhone)}</p>
          <p className="text-sm text-gray-500 whitespace-pre-wrap mt-1">{displayValue(invoiceData.businessAddress)}</p>
        </div>
        <div className="flex flex-col gap-1 w-full sm:w-1/2 sm:text-right">
          <div className="flex items-center justify-end gap-3 mb-2">
            <h2 className="text-4xl font-bold text-[#3B82F6] tracking-wider">INVOICE</h2>
            {invoiceData.paymentStatus === 'PAID' ? (
              <span className="bg-green-100 text-green-600 border border-green-300 px-3 py-1 rounded-full text-sm font-bold">
                PAID
              </span>
            ) : (
              <span className="bg-red-100 text-red-500 border border-red-300 px-3 py-1 rounded-full text-sm font-bold">
                UNPAID
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500"><span className="font-medium mr-2">Invoice #:</span> {displayValue(invoiceData.invoiceNumber)}</p>
          <p className="text-sm text-gray-500"><span className="font-medium mr-2">Date:</span> {displayValue(invoiceData.invoiceDate)}</p>
          <p className="text-sm text-gray-500"><span className="font-medium mr-2">Due:</span> {displayValue(invoiceData.dueDate)}</p>
        </div>
      </div>

      <hr className="border-t border-gray-200 mb-8" />

      {/* Bill To Section */}
      <div className="mb-10">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Bill To</h3>
        <div className="flex flex-col gap-1">
          <p className="text-base font-bold text-gray-900">{displayValue(invoiceData.clientName)}</p>
          <p className="text-sm text-gray-500 mt-1">{displayValue(invoiceData.clientEmail)}</p>
          <p className="text-sm text-gray-500 whitespace-pre-wrap mt-1">{displayValue(invoiceData.clientAddress)}</p>
        </div>
      </div>

      <hr className="border-t border-gray-200 mb-8" />

      {/* Items Table */}
      <div className="w-full mb-8 flex-1">
        <div className="grid grid-cols-12 border-b py-2 mb-2 px-4 shadow-sm border-gray-200">
          <div className="col-span-6 text-xs font-bold text-gray-400 uppercase tracking-wider">Description</div>
          <div className="col-span-2 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Qty</div>
          <div className="col-span-2 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Rate</div>
          <div className="col-span-2 text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</div>
        </div>

        {invoiceData.items.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-gray-400 italic bg-gray-50 rounded">— No items added —</div>
        ) : (
          <div className="flex flex-col">
            {invoiceData.items.map((item, index) => (
              <div key={item.id || index} className={`grid grid-cols-12 py-3 px-4 border border-transparent rounded-sm ${index % 2 === 0 ? 'bg-white' : 'bg-[#F9FAFB]'}`}>
                <div className="col-span-6 text-sm text-gray-800 break-words pr-4">{displayValue(item.description)}</div>
                <div className="col-span-2 text-right text-sm text-gray-600">{item.quantity || '—'}</div>
                <div className="col-span-2 text-right text-sm text-gray-600">{item.rate ? `${currencySymbol}${formatNumber(item.rate)}` : '—'}</div>
                <div className="col-span-2 text-right text-sm font-medium text-gray-800">{item.amount ? `${currencySymbol}${formatNumber(item.amount)}` : '—'}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Totals Section */}
      <div className="flex justify-end mb-12">
        <div className="w-full sm:w-80">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Subtotal</span>
            <span className="text-sm font-medium text-gray-800">{currencySymbol}{formatNumber(subtotal)}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-sm text-gray-500">Tax {taxRate > 0 ? `(${taxRate}%)` : ''}</span>
            <span className="text-sm font-medium text-gray-800">{currencySymbol}{formatNumber(taxAmount)}</span>
          </div>
          <div className="flex justify-between py-4 mt-2">
            <span className="text-lg font-bold text-gray-900">Total</span>
            <span className="text-xl font-bold text-[#3B82F6]">{currencySymbol}{formatNumber(total)}</span>
          </div>
        </div>
      </div>

      {/* Payment Details Section */}
      {hasPaymentDetails && (
        <div className="mb-10">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Payment Details</h3>
          <div className="flex flex-col gap-2">
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-gray-500 font-medium">Bank Name</span>
              <span className="text-sm font-bold text-gray-900">{displayValue(invoiceData.bankName)}</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-gray-500 font-medium">Account Number</span>
              <span className="text-sm font-bold text-gray-900">{displayValue(invoiceData.accountNumber)}</span>
            </div>
            <div className="flex items-baseline justify-between">
              <span className="text-sm text-gray-500 font-medium">Account Name</span>
              <span className="text-sm font-bold text-gray-900">{displayValue(invoiceData.accountName)}</span>
            </div>
          </div>
        </div>
      )}

      {/* Footer Notes section */}
      {(invoiceData.notes && invoiceData.notes.trim() !== '') && (
        <div className="mb-10 mt-auto pt-8">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Notes</h3>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">{invoiceData.notes}</p>
        </div>
      )}

      {/* Thank you footer */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <p className="text-center text-sm text-gray-400 italic">Thank you for your business!</p>
      </div>
    </div>
  );
};

export default InvoicePreview;
