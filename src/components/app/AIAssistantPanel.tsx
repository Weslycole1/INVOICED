import React, { useState } from 'react';
import { inputClass, labelClass } from '../ui/formStyles';
import { generateItemFromText, generateDescription, suggestPricing } from '../../lib/ai';
import type { InvoiceData } from '../../types/invoice';

interface AIAssistantPanelProps {
  invoiceData: InvoiceData;
  onAddItem: (item: { description: string; quantity: number; rate: number; amount: number }) => void;
  onUpdateNotes: (notes: string) => void;
}

const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({ invoiceData, onAddItem, onUpdateNotes }) => {
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');

  const handleGenerateItem = () => {
    const item = generateItemFromText(input);
    if (!item) {
      setMessage('Could not parse input. Try: "I designed a website for a client worth ₦250,000"');
      return;
    }
    onAddItem(item);
    setMessage(`Added: ${item.description} — ${invoiceData.currency === 'USD' ? '$' : '₦'}${item.amount.toLocaleString()}`);
    setInput('');
  };

  const handleSuggestPricing = () => {
    if (!input.trim()) {
      setMessage('Enter a service description first.');
      return;
    }
    const price = suggestPricing(input, invoiceData.currency);
    const symbol = invoiceData.currency === 'USD' ? '$' : '₦';
    setMessage(`Suggested price: ${symbol}${price.toLocaleString()}`);
  };

  const handleGenerateDescription = () => {
    const desc = generateDescription(input || 'default');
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
            className="bg-[#3B82F6] hover:bg-[#2563EB] text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          >
            Generate Item
          </button>
          <button
            type="button"
            onClick={handleSuggestPricing}
            className="border border-[#374151] text-[#9CA3AF] hover:text-white hover:border-[#3B82F6] rounded-lg px-4 py-2 text-sm font-medium transition-colors"
          >
            Suggest Pricing
          </button>
          <button
            type="button"
            onClick={handleGenerateDescription}
            className="border border-[#374151] text-[#9CA3AF] hover:text-white hover:border-[#3B82F6] rounded-lg px-4 py-2 text-sm font-medium transition-colors"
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
