import React, { useState, useRef } from 'react';
import DownloadButton from '../components/app/DownloadButton';
import { Link } from 'react-router-dom';
import InvoiceForm from '../components/app/InvoiceForm';
import InvoicePreview from '../components/app/InvoicePreview';
import type { InvoiceData } from '../types/invoice';

const InvoicePage: React.FC = () => {
  const [invoiceData, setInvoiceData] = useState<InvoiceData>({
    businessName: '',
    businessEmail: '',
    businessAddress: '',
    businessPhone: '',
    businessLogo: '',
    clientName: '',
    clientEmail: '',
    clientAddress: '',
    invoiceNumber: 'INV-001',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    notes: '',
    bankName: '',
    accountNumber: '',
    accountName: '',
    paymentStatus: 'UNPAID',
    taxRate: 0,
    currency: 'NGN',
    items: [
      { id: '1', description: '', quantity: 1, rate: 0, amount: 0 }
    ]
  });

  const previewRef = useRef<HTMLDivElement>(null);

  return (
    <div className="min-h-screen bg-[#0A0F1E] flex flex-col font-sans">
      {/* Top Bar */}
      <div className="bg-[#060B18] border-b border-[#1F2937] sticky top-0 z-50">
        <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-white hover:opacity-80 transition-opacity">
            <span className="text-2xl">🧾</span>
            <span>Invoiced</span>
          </Link>
          <DownloadButton previewRef={previewRef} />
        </div>
      </div>

      {/* Main Content Layout */}
      <main className="flex-1 max-w-screen-2xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col lg:flex-row gap-8 lg:gap-12 relative items-start">
        
        {/* Left Column (45%) */}
        <div className="w-full lg:w-[45%] flex flex-col">
          <h1 className="text-2xl font-bold text-white mb-6">Invoice Details</h1>
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 sm:p-8 min-h-[600px] shadow-lg shadow-black/20">
            <InvoiceForm invoiceData={invoiceData} setInvoiceData={setInvoiceData} />
          </div>
        </div>

        {/* Right Column (55%) */}
        <div className="w-full lg:w-[55%] sticky top-24">
          <h2 className="text-xl font-bold text-white mb-6">Live Preview</h2>
          <div ref={previewRef}>
            <InvoicePreview invoiceData={invoiceData} />
          </div>
        </div>

      </main>
    </div>
  );
};

export default InvoicePage;