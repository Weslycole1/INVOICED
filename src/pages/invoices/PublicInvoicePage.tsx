import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import InvoicePreview from '../../components/app/InvoicePreview';
import PaymentButton from '../../components/app/PaymentButton';
import DownloadButton from '../../components/app/DownloadButton';
import { fetchInvoiceByShareToken, invoiceRowToData } from '../../lib/invoices';
import type { InvoiceWithRelations } from '../../types/database';
import { calculateInvoiceTotals } from '../../lib/invoiceUtils';
import { useRef } from 'react';

const PublicInvoicePage: React.FC = () => {
  const { token } = useParams<{ token: string }>();
  const [invoice, setInvoice] = useState<InvoiceWithRelations | null>(null);
  const [loading, setLoading] = useState(true);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!token) return;

    fetchInvoiceByShareToken(token)
      .then(setInvoice)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center">
        <p className="text-[#9CA3AF]">Loading invoice...</p>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center">
        <p className="text-[#9CA3AF]">Invoice not found.</p>
      </div>
    );
  }

  const invoiceData = invoiceRowToData(invoice);
  const { total } = calculateInvoiceTotals(invoiceData);

  return (
    <div className="min-h-screen bg-[#0A0F1E] py-8 px-4">
      <div className="max-w-4xl mx-auto mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-white text-xl font-bold">Invoice {invoice.invoice_number}</h1>
        <div className="flex flex-wrap items-center gap-3">
          {invoice.status !== 'paid' && (
            <PaymentButton
              invoiceId={invoice.id}
              email={invoiceData.clientEmail || invoiceData.businessEmail}
              amount={total}
              currency={invoice.currency}
              onPaid={() => window.location.reload()}
            />
          )}
          <DownloadButton previewRef={previewRef} filename={`${invoice.invoice_number}.pdf`} />
        </div>
      </div>
      <div ref={previewRef}>
        <InvoicePreview invoiceData={invoiceData} template={invoice.template} />
      </div>
    </div>
  );
};

export default PublicInvoicePage;
