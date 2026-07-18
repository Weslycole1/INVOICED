import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import DownloadButton from '../components/app/DownloadButton';
import InvoiceForm from '../components/app/InvoiceForm';
import InvoicePreview from '../components/app/InvoicePreview';
import TemplateSelector from '../components/app/TemplateSelector';
import AIAssistantPanel from '../components/app/AIAssistantPanel';
import ShareInvoiceButton from '../components/app/ShareInvoiceButton';
import AppLayout from '../components/layout/AppLayout';
import { useAuth } from '../contexts/AuthContext';
import type { InvoiceData } from '../types/invoice';
import type { InvoiceTemplate } from '../types/database';
import { createDefaultInvoiceData, calculateInvoiceTotals } from '../lib/invoiceUtils';
import {
  fetchInvoiceById,
  fetchProfile,
  invoiceRowToData,
  saveInvoice,
  saveDraftInvoice,
} from '../lib/invoices';

const InvoicePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const previewRef = useRef<HTMLDivElement>(null);

  const [invoiceData, setInvoiceData] = useState<InvoiceData>(createDefaultInvoiceData());
  const [template, setTemplate] = useState<InvoiceTemplate>('classic');
  const [savedId, setSavedId] = useState<string | undefined>(id);
  const [shareToken, setShareToken] = useState<string>('');
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(!!id);

  useEffect(() => {
    if (!user || !id) {
      if (user) {
        fetchProfile(user.id).then((profile) => {
          if (profile) {
            setInvoiceData(createDefaultInvoiceData({
              businessName: profile.business_name || profile.full_name || '',
              businessEmail: profile.business_email || profile.email || '',
              businessAddress: profile.business_address || '',
              businessPhone: profile.business_phone || '',
              businessLogo: profile.business_logo || '',
              bankName: profile.bank_name || '',
              accountNumber: profile.account_number || '',
              accountName: profile.account_name || '',
            }));
          }
        });
      }
      setLoading(false);
      return;
    }

    const load = async () => {
      try {
        const [invoice, profile] = await Promise.all([
          fetchInvoiceById(id, user.id),
          fetchProfile(user.id),
        ]);
        setInvoiceData(invoiceRowToData(invoice, profile));
        setTemplate(invoice.template);
        setShareToken(invoice.share_token);
        setCustomerId(invoice.customer_id);
        setSavedId(invoice.id);
      } catch {
        setMessage('Failed to load invoice.');
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [user, id]);

  const handleSave = async (asDraft = false) => {
    if (!user) {
      navigate('/login');
      return;
    }

    setSaving(true);
    setMessage('');

    try {
      const saveFn = asDraft ? saveDraftInvoice : saveInvoice;
      const newId = await saveFn(user.id, invoiceData, {
        invoiceId: savedId,
        template,
        customerId,
      });
      setSavedId(newId);

      if (!id) {
        navigate(`/invoices/${newId}`, { replace: true });
      }

      const updated = await fetchInvoiceById(newId, user.id);
      setShareToken(updated.share_token);
      setMessage(asDraft ? 'Draft saved!' : 'Invoice saved!');
    } catch {
      setMessage('Failed to save invoice. Check your Supabase connection.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAIItem = (item: { description: string; quantity: number; rate: number; amount: number }) => {
    setInvoiceData((prev) => ({
      ...prev,
      items: [...prev.items, { id: crypto.randomUUID(), ...item }],
    }));
  };

  const { total } = calculateInvoiceTotals(invoiceData);

  if (loading) {
    return (
      <AppLayout title="Invoice">
        <div className="text-[#9CA3AF] text-center py-20">Loading invoice...</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout
      title={id ? 'Edit Invoice' : 'New Invoice'}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="border border-[#374151] text-[#9CA3AF] hover:text-white hover:border-[#3B82F6] rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="bg-[#10B981] hover:bg-[#059669] text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Invoice'}
          </button>
          <DownloadButton previewRef={previewRef} filename={`${invoiceData.invoiceNumber}.pdf`} />
        </div>
      }
    >
      {message && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-[#10B981]/10 border border-[#10B981]/30 text-[#10B981] text-sm">
          {message}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-start">
        <div className="w-full lg:w-[45%] flex flex-col gap-6">
          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 sm:p-8 shadow-lg shadow-black/20">
            <InvoiceForm invoiceData={invoiceData} setInvoiceData={setInvoiceData} />
          </div>

          <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 shadow-lg shadow-black/20">
            <TemplateSelector value={template} onChange={setTemplate} />
          </div>

          <AIAssistantPanel
            invoiceData={invoiceData}
            onAddItem={handleAddAIItem}
            onUpdateNotes={(notes) => setInvoiceData((prev) => ({ ...prev, notes }))}
          />

          {shareToken && savedId && (
            <div className="bg-[#111827] border border-[#1F2937] rounded-xl p-6 shadow-lg shadow-black/20">
              <h3 className="text-white font-bold mb-3">Share Invoice</h3>
              <ShareInvoiceButton
                shareToken={shareToken}
                invoiceNumber={invoiceData.invoiceNumber}
                total={total}
                currency={invoiceData.currency}
              />
            </div>
          )}
        </div>

        <div className="w-full lg:w-[55%] sticky top-24">
          <h2 className="text-xl font-bold text-white mb-6">Live Preview</h2>
          <div ref={previewRef}>
            <InvoicePreview invoiceData={invoiceData} template={template} />
          </div>
        </div>
      </div>

      {!user && (
        <div className="mt-8 text-center">
          <p className="text-[#9CA3AF] text-sm">
            <Link to="/login" className="text-[#3B82F6] hover:underline">Sign in</Link> to save invoices to the cloud.
          </p>
        </div>
      )}
    </AppLayout>
  );
};

export default InvoicePage;
