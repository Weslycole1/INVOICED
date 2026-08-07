import React, { useState } from 'react';
import { buttonPrimaryClass, buttonSecondaryClass } from '../ui/formStyles';
import { copyShareLink, shareInvoiceViaWhatsApp } from '../../lib/whatsapp';

interface ShareInvoiceButtonProps {
  shareToken: string;
  invoiceNumber: string;
  total: number;
  currency: 'NGN' | 'USD' | 'EUR' | 'GBP';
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
        className={`${buttonPrimaryClass} w-auto px-4 py-2.5 bg-[#25D366] hover:bg-[#1da851]`}
      >
        <span>WhatsApp</span>
      </button>
      <button
        type="button"
        onClick={handleCopy}
        className={`${buttonSecondaryClass} w-auto px-4 py-2.5`}
      >
        {copied ? 'Copied!' : 'Copy Link'}
      </button>
    </div>
  );
};

export default ShareInvoiceButton;
