import React, { useState } from 'react';
import { buttonPrimaryClass, buttonSecondaryClass, inputClass, labelClass } from '../ui/formStyles';
import { generateItemFromText, generateDescription, suggestPricing, callOpenAI, getAIAvailabilityMessage } from '../../lib/ai';
import type { InvoiceData } from '../../types/invoice';

interface AIAssistantPanelProps {
  invoiceData: InvoiceData;
  onAddItem: (item: { description: string; quantity: number; rate: number; amount: number }) => void;
  onUpdateNotes: (notes: string) => void;
}

const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({ invoiceData, onAddItem, onUpdateNotes }) => {
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');

  const handleGenerateItem = async () => {
    if (!input.trim()) {
      setMessage('Enter a service description first.');
      return;
    }

    const offlineMessage = getAIAvailabilityMessage();
    if (offlineMessage) {
      setMessage(`${offlineMessage} Using built-in suggestions.`);
    }

    const aiHint = await callOpenAI(`Turn this service description into a concise invoice item: ${input}`);
    const item = generateItemFromText(aiHint ? `${input}\n${aiHint}` : input);

    if (!item) {
      setMessage('Could not parse input. Try: "I designed a website for a client worth ₦250,000"');
      return;
    }

    onAddItem(item);
    setMessage(`Added: ${item.description} — ${invoiceData.currency === 'USD' ? '$' : '₦'}${item.amount.toLocaleString()}`);
    setInput('');
  };

  const handleSuggestPricing = async () => {
    if (!input.trim()) {
      setMessage('Enter a service description first.');
      return;
    }

    const offlineMessage = getAIAvailabilityMessage();
    if (offlineMessage) {
      setMessage(`${offlineMessage} Using built-in suggestions.`);
    }

    const aiHint = await callOpenAI(`Suggest a fair invoice price for this service and respond with just a number: ${input}`);
    const parsed = aiHint ? Number(aiHint.replace(/[^0-9.]/g, '')) : NaN;
    const price = Number.isFinite(parsed) && parsed > 0 ? parsed : suggestPricing(input, invoiceData.currency);
    const symbol = invoiceData.currency === 'USD' ? '$' : '₦';
    setMessage(`Suggested price: ${symbol}${price.toLocaleString()}`);
  };

  const handleGenerateDescription = async () => {
    const offlineMessage = getAIAvailabilityMessage();
    if (offlineMessage) {
      setMessage(`${offlineMessage} Using built-in suggestions.`);
    }

    const aiDescription = await callOpenAI(`Write a polished invoice note for this service: ${input || 'professional services'}`);
    const desc = aiDescription?.trim() || generateDescription(input || 'default');
    onUpdateNotes(desc);
    setMessage('Invoice description added to notes.');
  };

  return (
    <div className="border border-[#374151] rounded-xl p-5 bg-[#111827]/50">
      <h4 className="text-[#8B5CF6] text-xs font-bold tracking-widest uppercase mb-4">
        ✨ AI Assistant
      </h4>
      <div className="space-y-3">
        <div>
          <label className={labelClass}>Describe your service</label>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={2}
            placeholder='e.g. "I designed a website for a client worth ₦250,000"'
            className={inputClass}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleGenerateItem}
            className={`${buttonPrimaryClass} w-auto px-4 py-2.5`}
          >
            Generate Item
          </button>
          <button
            type="button"
            onClick={handleSuggestPricing}
            className={`${buttonSecondaryClass} w-auto px-4 py-2.5`}
          >
            Suggest Pricing
          </button>
          <button
            type="button"
            onClick={handleGenerateDescription}
            className={`${buttonSecondaryClass} w-auto px-4 py-2.5`}
          >
            Generate Description
          </button>
        </div>
        {message && <p className="text-sm text-[#10B981]">{message}</p>}
      </div>
    </div>
  );
};

export default AIAssistantPanel;
