import React from 'react';
import type { InvoiceTemplate } from '../../types/database';
import { TEMPLATE_OPTIONS } from '../../lib/invoiceUtils';
import { labelClass } from '../ui/formStyles';

const templateDescriptions: Record<InvoiceTemplate, string> = {
  classic: 'Clean and professional for traditional billing.',
  modern: 'Bold header and polished structure for contemporary brands.',
  minimal: 'Simple and refined for understated presentations.',
};

interface TemplateSelectorProps {
  value: InvoiceTemplate;
  onChange: (template: InvoiceTemplate) => void;
}

const TemplateSelector: React.FC<TemplateSelectorProps> = ({ value, onChange }) => (
  <div>
    <label className={labelClass}>Invoice Template</label>
    <div className="grid gap-2 sm:grid-cols-3">
      {TEMPLATE_OPTIONS.map((option) => {
        const selected = value === option.value;

        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            className={`min-h-[58px] rounded-xl border px-3 py-3 text-left transition-all duration-200 ${
              selected
                ? 'border-[#3B82F6] bg-[#3B82F6] text-white shadow-lg shadow-blue-500/15'
                : 'border-[#374151] bg-[#111827]/60 text-[#E5E7EB] hover:border-[#3B82F6] hover:text-white'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold">{option.label}</span>
              {selected && <span className="text-[10px] uppercase tracking-[0.24em]">Active</span>}
            </div>
            <p className={`mt-1 text-xs leading-5 ${selected ? 'text-blue-100' : 'text-[#9CA3AF]'}`}>
              {templateDescriptions[option.value]}
            </p>
          </button>
        );
      })}
    </div>
  </div>
);

export default TemplateSelector;
