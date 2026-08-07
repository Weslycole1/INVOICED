import { getShareUrl } from './invoices';
import { getCurrencySymbol } from './invoiceUtils';

export const buildWhatsAppShareUrl = (message: string) =>
  `https://wa.me/?text=${encodeURIComponent(message)}`;

export const shareInvoiceViaWhatsApp = (shareToken: string, invoiceNumber: string, total: number, currency: 'NGN' | 'USD' | 'EUR' | 'GBP') => {
  const symbol = getCurrencySymbol(currency);
  const link = getShareUrl(shareToken);
  const message = `Hi! Here is your invoice ${invoiceNumber} for ${symbol}${total.toLocaleString()}.\n\nView invoice: ${link}`;
  window.open(buildWhatsAppShareUrl(message), '_blank');
};

export const copyShareLink = async (shareToken: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(getShareUrl(shareToken));
    return true;
  } catch {
    return false;
  }
};

export const sharePdfViaWhatsApp = (invoiceNumber: string) => {
  const message = `Hi! I've attached invoice ${invoiceNumber}. Please review and let me know if you have any questions.`;
  window.open(buildWhatsAppShareUrl(message), '_blank');
};
