import React from 'react';
import type { InvoiceTemplate } from '../../types/database';
import { TEMPLATE_OPTIONS } from '../../lib/invoiceUtils';
import { labelClass } from '../ui/formStyles';

interface TemplateSelectorProps {
  value: InvoiceTemplate;
  onChange: (template: InvoiceTemplate) => void;
}

const TemplateSelector: React.FC<TemplateSelectorProps> = ({ value, onChange }) => (
  <div>
    <label className={labelClass}>Invoice Template</label>
    <div className="flex gap-2">
      {TEMPLATE_OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={`flex-1 rounded-lg px-3 py-2 text-sm font-medium transition ${
            value === option.value
              ? 'bg-[#3B82F6] text-white'
              : 'border border-[#374151] text-[#9CA3AF] hover:text-white hover:border-[#3B82F6]'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  </div>
);

export default TemplateSelector;
