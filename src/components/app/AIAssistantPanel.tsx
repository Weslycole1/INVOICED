import React, { useMemo, useState } from 'react';
import { buttonPrimaryClass, buttonSecondaryClass, inputClass, labelClass } from '../ui/formStyles';
import { generateItemFromText, generateDescription, suggestPricing, callOpenAI, getAIAvailabilityMessage, parseInvoiceDraftFromText, normalizeCurrency } from '../../lib/ai';
import type { InvoiceData } from '../../types/invoice';

interface AIAssistantPanelProps {
  invoiceData: InvoiceData;
  onAddItem: (item: { description: string; quantity: number; rate: number; amount: number }) => void;
  onUpdateNotes: (notes: string) => void;
  onPopulateInvoice: (updates: Partial<InvoiceData>) => void;
}

const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({ invoiceData, onAddItem, onUpdateNotes, onPopulateInvoice }) => {
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [messageTone, setMessageTone] = useState<'success' | 'info'>('success');

  const examples = useMemo(() => [
    'Create an invoice for John for logo design worth ₦150,000 due next Friday.',
    'Invoice Maya for 3 website pages at $450 each due 15 May.',
    'Draft a consulting invoice for Ada for ₦320,000 with payment due in 10 days.',
  ], []);

  const handleGenerateItem = async () => {
    if (!input.trim()) {
      setMessage('Enter a service description first.');
      setMessageTone('info');
      return;
    }

    const offlineMessage = getAIAvailabilityMessage();
    if (offlineMessage) {
      setMessage(`${offlineMessage} Using built-in suggestions.`);
      setMessageTone('info');
    }

    const aiHint = await callOpenAI(`Turn this service description into a concise invoice item: ${input}`);
    const item = generateItemFromText(aiHint ? `${input}\n${aiHint}` : input);

    if (!item) {
      setMessage('Could not parse input. Try: "I designed a website for a client worth ₦250,000"');
      setMessageTone('info');
      return;
    }

    onAddItem(item);
    setMessage(`Added: ${item.description} — ${invoiceData.currency === 'USD' ? '$' : '₦'}${item.amount.toLocaleString()}`);
    setMessageTone('success');
    setInput('');
  };

  const handleSuggestPricing = async () => {
    if (!input.trim()) {
      setMessage('Enter a service description first.');
      setMessageTone('info');
      return;
    }

    const offlineMessage = getAIAvailabilityMessage();
    if (offlineMessage) {
      setMessage(`${offlineMessage} Using built-in suggestions.`);
      setMessageTone('info');
    }

    const aiHint = await callOpenAI(`Suggest a fair invoice price for this service and respond with just a number: ${input}`);
    const parsed = aiHint ? Number(aiHint.replace(/[^0-9.]/g, '')) : NaN;
    const price = Number.isFinite(parsed) && parsed > 0 ? parsed : suggestPricing(input, invoiceData.currency as 'NGN' | 'USD' | 'EUR' | 'GBP');
    const symbol = invoiceData.currency === 'USD' ? '$' : '₦';
    setMessage(`Suggested price: ${symbol}${price.toLocaleString()}`);
    setMessageTone('success');
  };

  const handleGenerateDescription = async () => {
    const offlineMessage = getAIAvailabilityMessage();
    if (offlineMessage) {
      setMessage(`${offlineMessage} Using built-in suggestions.`);
      setMessageTone('info');
    }

    const aiDescription = await callOpenAI(`Write a polished invoice note for this service: ${input || 'professional services'}`);
    const desc = aiDescription?.trim() || generateDescription(input || 'default');
    onUpdateNotes(desc);
    setMessage('Invoice note added to the form.');
    setMessageTone('success');
  };

  const handlePopulateInvoice = async () => {
    if (!input.trim()) {
      setMessage('Enter a service description first.');
      setMessageTone('info');
      return;
    }

    setIsParsing(true);
    setMessage('Parsing invoice details…');
    setMessageTone('info');

    const aiHint = await callOpenAI(`Extract client name, description, quantity, unit price, currency, due date, and notes from this invoice request. Return a concise JSON object with keys clientName, description, quantity, unitPrice, currency, dueDate, notes. Text: ${input}`);
    let parsed = parseInvoiceDraftFromText(input);

    if (aiHint) {
      try {
        const parsedJson = JSON.parse(aiHint);
        const parsedCurrency = parsedJson.currency ? normalizeCurrency(String(parsedJson.currency)) : parsed.currency;
        parsed = {
          ...parsed,
          clientName: parsedJson.clientName || parsed.clientName,
          description: parsedJson.description || parsed.description,
          quantity: parsedJson.quantity || parsed.quantity,
          unitPrice: parsedJson.unitPrice || parsed.unitPrice,
          currency: parsedCurrency,
          dueDate: parsedJson.dueDate || parsed.dueDate,
          notes: parsedJson.notes || parsed.notes,
        };
      } catch {
        // Fall back to heuristic parsing.
      }
    }

    const currency = parsed.currency || invoiceData.currency || 'NGN';
    const unitPrice = Number(parsed.unitPrice) > 0 ? Number(parsed.unitPrice) : 0;

    if (!parsed.description && !parsed.clientName && !parsed.notes) {
      setMessage('No invoice details were detected. Try a more specific request.');
      setMessageTone('info');
      setIsParsing(false);
      return;
    }

    const noteText = [parsed.notes, parsed.dueDate ? `Due date: ${parsed.dueDate}` : ''].filter(Boolean).join('\n');
    const item = generateItemFromText(`${parsed.description || input} ${unitPrice > 0 ? `${currency === 'USD' ? '$' : currency === 'GBP' ? '£' : currency === 'EUR' ? '€' : '₦'}${unitPrice}` : ''}`);

    if (item) {
      onAddItem(item);
    }

    onPopulateInvoice({
      clientName: parsed.clientName || invoiceData.clientName,
      currency: (parsed.currency || invoiceData.currency || 'NGN') as InvoiceData['currency'],
      dueDate: parsed.dueDate || invoiceData.dueDate,
      notes: noteText || generateDescription(parsed.description || input),
    });

    setMessage(`Auto-filled invoice details${parsed.clientName ? ` for ${parsed.clientName}` : ''}${parsed.description ? ` • ${parsed.description}` : ''}`);
    setMessageTone('success');
    setInput('');
    setIsParsing(false);
  };

  return (
    <div className="border border-[#374151] rounded-xl p-5 bg-[#111827]/50">
      <h4 className="text-[#8B5CF6] text-xs font-bold tracking-widest uppercase mb-4">✨ AI Assistant</h4>
      <p className="mb-4 text-sm text-[#9CA3AF]">Describe a service and the assistant will turn it into invoice-ready details.</p>
      <div className="space-y-3">
        <div>
          <label className={labelClass}>Describe your service</label>
          <textarea value={input} onChange={(e) => setInput(e.target.value)} rows={3} placeholder='e.g. "Create an invoice for John for logo design worth ₦150,000 due next Friday."' className={inputClass} />
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleGenerateItem} className={`${buttonPrimaryClass} w-auto px-4 py-2.5`}>Generate Item</button>
          <button type="button" onClick={handleSuggestPricing} className={`${buttonSecondaryClass} w-auto px-4 py-2.5`}>Suggest Pricing</button>
          <button type="button" onClick={handleGenerateDescription} className={`${buttonSecondaryClass} w-auto px-4 py-2.5`}>Generate Description</button>
          <button type="button" onClick={handlePopulateInvoice} disabled={isParsing} className={`${buttonPrimaryClass} w-auto px-4 py-2.5 ${isParsing ? 'opacity-70' : ''}`}>
            {isParsing ? 'Parsing…' : 'Populate Invoice'}
          </button>
        </div>
        <div className="rounded-xl border border-[#1F2937] bg-[#0B1220] p-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#9CA3AF]">Try an example</p>
          <div className="flex flex-wrap gap-2">
            {examples.map((example) => (
              <button key={example} type="button" onClick={() => setInput(example)} className="rounded-full border border-[#374151] px-3 py-1.5 text-xs text-[#E5E7EB] transition-colors hover:border-[#3B82F6] hover:text-white">
                {example}
              </button>
            ))}
          </div>
        </div>
        {message && <p className={`text-sm ${messageTone === 'success' ? 'text-[#10B981]' : 'text-[#3B82F6]'}`}>{message}</p>}
      </div>
    </div>
  );
};

export default AIAssistantPanel;
