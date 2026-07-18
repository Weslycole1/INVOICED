import React, { useState } from 'react';
import { copyShareLink, shareInvoiceViaWhatsApp } from '../../lib/whatsapp';

interface ShareInvoiceButtonProps {
  shareToken: string;
  invoiceNumber: string;
  total: number;
  currency: 'NGN' | 'USD';
}

const ShareInvoiceButton: React.FC<ShareInvoiceButtonProps> = ({
  shareToken,
  invoiceNumber,
  total,
  currency,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const success = await copyShareLink(shareToken);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => shareInvoiceViaWhatsApp(shareToken, invoiceNumber, total, currency)}
        className="bg-[#25D366] hover:bg-[#1da851] text-white rounded-lg px-4 py-2 text-sm font-medium transition-colors flex items-center gap-2"
      >
        <span>WhatsApp</span>
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className="border border-[#374151] text-[#9CA3AF] hover:text-white hover:border-[#3B82F6] rounded-lg px-4 py-2 text-sm font-medium transition-colors"
      >
        {copied ? 'Copied!' : 'Copy Link'}
      </button>
    </div>
  );
};

export default ShareInvoiceButton;
