import React from 'react';
import type { InvoiceData } from '../../types/invoice';
import type { InvoiceTemplate } from '../../types/database';
import { getCurrencySymbol } from '../../lib/invoiceUtils';

interface InvoicePreviewProps {
  invoiceData: InvoiceData;
  template?: InvoiceTemplate;
}

const TEMPLATE_STYLES: Record<InvoiceTemplate, {
  container: string;
  heading: string;
  accent: string;
  headerBg: string;
}> = {
  classic: {
    container: 'bg-white text-gray-900',
    heading: 'text-4xl font-bold text-[#3B82F6] tracking-wider',
    accent: 'text-[#3B82F6]',
    headerBg: '',
  },
  modern: {
    container: 'bg-white text-gray-900',
    heading: 'text-4xl font-bold text-gray-900 tracking-tight',
    accent: 'text-[#10B981]',
    headerBg: 'bg-gradient-to-r from-[#0A0F1E] to-[#1F2937] text-white -mx-8 sm:-mx-12 -mt-8 sm:-mt-12 px-8 sm:px-12 pt-8 sm:pt-12 pb-6 mb-8 rounded-t-sm',
  },
  minimal: {
    container: 'bg-[#FAFAFA] text-gray-900 border border-gray-200',
    heading: 'text-3xl font-light text-gray-800 tracking-wide',
    accent: 'text-gray-900',
    headerBg: '',
  },
};

const InvoicePreview: React.FC<InvoicePreviewProps> = ({ invoiceData, template = 'classic' }) => {
  const currencySymbol = getCurrencySymbol(invoiceData.currency);
  const styles = TEMPLATE_STYLES[template];

  const displayValue = (val?: string) => {
    if (typeof val !== 'string') return '';
    const trimmed = val.trim();
    return trimmed !== '' ? val : '';
  };

  const hasPaymentDetails = Boolean(
    invoiceData.bankName.trim() ||
    invoiceData.accountNumber.trim() ||
    invoiceData.accountName.trim()
  );

  const subtotal = invoiceData.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const taxRate = Number(invoiceData.taxRate) || 0;
  const taxAmount = (subtotal * taxRate) / 100;
  const total = subtotal + taxAmount;
  const formatNumber = (num: number) => num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const headerContent = (
    <div className="flex flex-col sm:flex-row justify-between items-start gap-6 sm:gap-0">
      <div className="flex flex-col gap-1 w-full sm:w-1/2">
        {invoiceData.businessLogo && (
          <img src={invoiceData.businessLogo} alt="Business logo" className="max-h-16 object-contain mb-2" />
        )}
        <h1 className={`text-3xl font-bold ${template === 'modern' ? 'text-white' : 'text-gray-900'}`}>
          {displayValue(invoiceData.businessName)}
        </h1>
        <p className={`text-sm mt-2 ${template === 'modern' ? 'text-gray-300' : 'text-gray-500'}`}>
          {displayValue(invoiceData.businessEmail)}
        </p>
        <p className={`text-sm ${template === 'modern' ? 'text-gray-300' : 'text-gray-500'}`}>
          {displayValue(invoiceData.businessPhone)}
        </p>
        <p className={`text-sm whitespace-pre-wrap mt-1 ${template === 'modern' ? 'text-gray-300' : 'text-gray-500'}`}>
          {displayValue(invoiceData.businessAddress)}
        </p>
      </div>
      <div className="flex flex-col gap-1 w-full sm:w-1/2 sm:text-right">
        <div className="flex items-center justify-end gap-3 mb-2">
          <h2 className={styles.heading}>INVOICE</h2>
          {invoiceData.paymentStatus === 'PAID' ? (
            <span className="bg-green-100 text-green-600 border border-green-300 px-3 py-1 rounded-full text-sm font-bold">PAID</span>
          ) : (
            <span className="bg-red-100 text-red-500 border border-red-300 px-3 py-1 rounded-full text-sm font-bold">UNPAID</span>
          )}
        </div>
        <p className={`text-sm ${template === 'modern' ? 'text-gray-300' : 'text-gray-500'}`}>
          <span className="font-medium mr-2">Invoice #:</span> {displayValue(invoiceData.invoiceNumber)}
        </p>
        <p className={`text-sm ${template === 'modern' ? 'text-gray-300' : 'text-gray-500'}`}>
          <span className="font-medium mr-2">Date:</span> {displayValue(invoiceData.invoiceDate)}
        </p>
        <p className={`text-sm ${template === 'modern' ? 'text-gray-300' : 'text-gray-500'}`}>
          <span className="font-medium mr-2">Due:</span> {displayValue(invoiceData.dueDate)}
        </p>
      </div>
    </div>
  );

  return (
    <div className={`${styles.container} font-sans p-6 sm:p-10 lg:p-12 w-full h-full max-w-4xl mx-auto rounded-[24px] border border-gray-200/70 shadow-[0_30px_80px_-35px_rgba(15,23,42,0.45)] flex flex-col overflow-hidden`}>
      {template === 'modern' ? (
        <div className={styles.headerBg}>{headerContent}</div>
      ) : (
        <>
          {headerContent}
          <hr className="border-t border-gray-200 mb-8" />
        </>
      )}

      <div className="mb-10">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Bill To</h3>
        <div className="flex flex-col gap-1">
          <p className="text-base font-bold text-gray-900">{displayValue(invoiceData.clientName)}</p>
          <p className="text-sm text-gray-500 mt-1">{displayValue(invoiceData.clientEmail)}</p>
          <p className="text-sm text-gray-500 whitespace-pre-wrap mt-1">{displayValue(invoiceData.clientAddress)}</p>
        </div>
      </div>

      <hr className="border-t border-gray-200 mb-8" />

      <div className="w-full mb-8 flex-1 min-w-0">
        <div className="w-full overflow-x-auto">
          <div className="min-w-[760px]">
            <div className={`grid grid-cols-[minmax(0,1fr)_80px_140px_160px] gap-5 border-b py-2 mb-2 px-4 ${template === 'minimal' ? 'border-gray-300' : 'border-gray-200 shadow-sm'}`}>
              <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Description</div>
              <div className="text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Qty</div>
              <div className="text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Rate</div>
              <div className="text-right text-xs font-bold text-gray-400 uppercase tracking-wider">Amount</div>
            </div>

            {invoiceData.items.length === 0 ? (
              <div className="px-4 py-8 text-center text-sm text-gray-400 italic bg-gray-50 rounded">— No items added —</div>
            ) : (
              <div className="flex flex-col">
                {invoiceData.items.map((item, index) => (
                  <div
                    key={item.id || index}
                    className={`grid grid-cols-[minmax(0,1fr)_80px_140px_160px] gap-5 py-3.5 px-4 border border-transparent rounded-sm ${
                      template === 'minimal'
                        ? 'border-b border-gray-100'
                        : index % 2 === 0 ? 'bg-white' : 'bg-[#F9FAFB]'
                    }`}
                  >
                    <div className="min-w-0 text-sm text-gray-800 break-words pr-3">{displayValue(item.description)}</div>
                    <div className="text-right text-sm text-gray-600 whitespace-nowrap">{item.quantity || ''}</div>
                    <div className="text-right text-sm text-gray-600 whitespace-nowrap">{item.rate ? `${currencySymbol}${formatNumber(item.rate)}` : ''}</div>
                    <div className="text-right text-sm font-medium text-gray-800 whitespace-nowrap overflow-visible">{item.amount ? `${currencySymbol}${formatNumber(item.amount)}` : ''}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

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
            <span className={`text-xl font-bold ${styles.accent}`}>{currencySymbol}{formatNumber(total)}</span>
          </div>
        </div>
      </div>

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

      {invoiceData.notes?.trim() && (
        <div className="mb-10 mt-auto pt-8">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">Notes</h3>
          <p className="text-sm text-gray-600 whitespace-pre-wrap">{invoiceData.notes}</p>
        </div>
      )}

      <div className="mt-8 pt-8 border-t border-gray-200">
        <p className="text-center text-sm text-gray-400 italic">Thank you for your business!</p>
      </div>
    </div>
  );
};

export default InvoicePreview;
