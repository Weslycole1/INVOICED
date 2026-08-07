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
import { buttonPrimaryClass, buttonSecondaryClass, surfaceCardClass } from '../components/ui/formStyles';
import { createDefaultInvoiceData, calculateInvoiceTotals } from '../lib/invoiceUtils';
import { fetchCustomers } from '../lib/customers';
import {
  fetchInvoiceById,
  fetchProfile,
  invoiceRowToData,
  saveInvoice,
  saveDraftInvoice,
} from '../lib/invoices';
import type { Customer } from '../types/database';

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
  const [customers, setCustomers] = useState<Customer[]>([]);

  useEffect(() => {
    if (!user) return;

    const loadCustomers = async () => {
      try {
        const data = await fetchCustomers(user.id);
        setCustomers(data);
      } catch (err) {
        console.error(err);
      }
    };

    loadCustomers();
  }, [user]);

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

  const applyInvoiceUpdates = (updates: Partial<InvoiceData>) => {
    setInvoiceData((prev) => ({
      ...prev,
      ...updates,
      currency: updates.currency ?? prev.currency,
    }));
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
            className={`${buttonSecondaryClass} w-auto px-4 py-2.5`}
          >
            Save Draft
          </button>
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className={`${buttonPrimaryClass} w-auto bg-[#10B981] hover:bg-[#059669] px-4 py-2.5`}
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

      <div className="flex flex-col gap-6 xl:grid xl:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)] xl:items-start xl:gap-8">
        <div className="flex w-full flex-col gap-6">
          <div className={`${surfaceCardClass} p-5 sm:p-6`}>
            <label className="mb-2 block text-sm font-semibold text-[#9CA3AF]">Select existing customer</label>
            <select
              value={customerId ?? ''}
              onChange={(e) => {
                const selected = e.target.value;
                setCustomerId(selected || null);
                const chosen = customers.find((item) => item.id === selected);
                if (chosen) {
                  setInvoiceData((prev) => ({
                    ...prev,
                    clientName: chosen.full_name || 'Customer',
                    clientEmail: chosen.email || prev.clientEmail,
                    clientAddress: chosen.address || prev.clientAddress,
                  }));
                }
              }}
              className="w-full rounded-xl border border-[#374151] bg-[#0B1220] px-3 py-3 text-sm text-white outline-none"
            >
              <option value="">No customer selected</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.full_name}</option>
              ))}
            </select>
          </div>
          <div className={`${surfaceCardClass} p-5 sm:p-7 lg:p-8`}>
            <InvoiceForm invoiceData={invoiceData} setInvoiceData={setInvoiceData} />
          </div>

          <div className="rounded-2xl border border-[#1F2937] bg-[#111827]/80 p-5 shadow-[0_20px_60px_rgba(2,6,23,0.25)] sm:p-6">
            <TemplateSelector value={template} onChange={setTemplate} />
          </div>

          <AIAssistantPanel
            invoiceData={invoiceData}
            onAddItem={handleAddAIItem}
            onUpdateNotes={(notes) => setInvoiceData((prev) => ({ ...prev, notes }))}
            onPopulateInvoice={applyInvoiceUpdates}
          />

          {shareToken && savedId && (
            <div className={`${surfaceCardClass} p-6`}>
              <h3 className="mb-3 text-white font-bold">Share Invoice</h3>
              <ShareInvoiceButton
                shareToken={shareToken}
                invoiceNumber={invoiceData.invoiceNumber}
                total={total}
                currency={invoiceData.currency}
              />
            </div>
          )}
        </div>

        <div className="w-full xl:sticky xl:top-24 xl:self-start">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-white">Live Preview</h2>
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#9CA3AF]">Real-time</span>
          </div>
          <div ref={previewRef} className="overflow-hidden rounded-[24px] border border-[#1F2937]/80 bg-[#0B1220] p-2 shadow-[0_30px_80px_-30px_rgba(2,6,23,0.65)] sm:p-3">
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
