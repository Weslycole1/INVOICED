export interface GeneratedInvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface AIInsight {
  type: 'tip' | 'warning' | 'info';
  message: string;
}

type ParsedCurrency = 'USD' | 'NGN' | 'GBP' | 'EUR';

interface ParsedInvoiceDraft {
  clientName?: string;
  description?: string;
  quantity?: number;
  unitPrice?: number;
  currency?: ParsedCurrency;
  dueDate?: string;
  notes?: string;
}

export const normalizeCurrency = (value?: string): ParsedCurrency => {
  switch (value?.toLowerCase()) {
    case 'usd':
      return 'USD';
    case 'gbp':
      return 'GBP';
    case 'eur':
      return 'EUR';
    default:
      return 'NGN';
  }
};

const parseMoneyValue = (text: string): { amount: number; currency: ParsedCurrency } | null => {
  const normalized = text.replace(/,/g, '').trim();
  const toAmount = (amount: string, scale?: string) => {
    const base = Number(amount);
    if (!Number.isFinite(base)) return null;
    switch (scale?.toLowerCase()) {
      case 'k':
        return base * 1000;
      case 'm':
        return base * 1000000;
      case 'b':
        return base * 1000000000;
      default:
        return base;
    }
  };

  const currencyMatch = normalized.match(/\b(usd|ngn|gbp|eur)\b/i);
  const currency = currencyMatch ? normalizeCurrency(currencyMatch[1]) : undefined;

  const symbolMatch = normalized.match(/(?:£|₦|\$|€)\s*(\d+(?:\.\d{1,2})?)(?:\s*(k|m|b))?/i);
  if (symbolMatch) {
    const amount = toAmount(symbolMatch[1], symbolMatch[2]);
    const symbol = symbolMatch[0].trim().charAt(0);
    const inferredCurrency = symbol === '$' ? 'USD' : symbol === '£' ? 'GBP' : symbol === '€' ? 'EUR' : 'NGN';
    return amount === null ? null : { amount, currency: inferredCurrency };
  }

  const codeBeforeMatch = normalized.match(/\b(?:usd|ngn|gbp|eur)\s*(\d+(?:\.\d{1,2})?)(?:\s*(k|m|b))?/i);
  if (codeBeforeMatch) {
    const amount = toAmount(codeBeforeMatch[1], codeBeforeMatch[2]);
    const inferredCurrency = normalizeCurrency(codeBeforeMatch[0].split(/[0-9]/)[0]);
    return amount === null ? null : { amount, currency: inferredCurrency };
  }

  const codeAfterMatch = normalized.match(/(\d+(?:\.\d{1,2})?)(?:\s*(k|m|b))?\s*(?:usd|ngn|gbp|eur)\b/i);
  if (codeAfterMatch) {
    const amount = toAmount(codeAfterMatch[1], codeAfterMatch[2]);
    return amount === null ? null : { amount, currency: normalizeCurrency(codeAfterMatch[3]) };
  }

  const directMatch = normalized.match(/(?:^|[^\w])(\d+(?:\.\d{1,2})?)(?:\s*(k|m|b))?(?:\s*(?:usd|ngn|gbp|eur))?/i);
  if (directMatch) {
    const amount = toAmount(directMatch[1], directMatch[2]);
    return amount === null ? null : { amount, currency: currency ?? 'NGN' };
  }
  return null;
};

const parseDate = (text: string): string | undefined => {
  const dueDateMatch = text.match(/due(?:\s+date)?\s*(?:on|by)?\s*([0-9]{4}-[0-9]{2}-[0-9]{2})/i);
  if (dueDateMatch) return dueDateMatch[1];

  const monthMatch = text.match(/due(?:\s+date)?\s*(?:on|by)?\s*([A-Za-z]+\s+\d{1,2},?\s+\d{4})/i);
  if (monthMatch) {
    const parsed = new Date(monthMatch[1]);
    if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().split('T')[0];
  }

  return undefined;
};

const parseClientName = (text: string): string | undefined => {
  const patterns = [
    /for\s+([A-Z][A-Za-z0-9.&'\-]+(?:\s+[A-Z][A-Za-z0-9.&'\-]+)*)/,
    /client\s+([A-Z][A-Za-z0-9.&'\-]+(?:\s+[A-Z][A-Za-z0-9.&'\-]+)*)/i,
    /to\s+([A-Z][A-Za-z0-9.&'\-]+(?:\s+[A-Z][A-Za-z0-9.&'\-]+)*)/,
  ];
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match[1].trim();
  }
  return undefined;
};

const buildDescription = (text: string): string => {
  const lower = text.toLowerCase();
  if (lower.includes('website')) return 'Website Design';
  if (lower.includes('logo')) return 'Logo Design';
  if (lower.includes('consult')) return 'Consulting Services';
  if (lower.includes('photo')) return 'Photography Services';
  if (lower.includes('video')) return 'Video Production';
  if (lower.includes('app')) return 'App Development';
  if (lower.includes('design')) return 'Design Services';
  if (lower.includes('develop')) return 'Development Services';
  if (lower.includes('write') || lower.includes('content')) return 'Content Writing';
  if (lower.includes('market')) return 'Marketing Services';
  const worthMatch = lower.match(/worth\s+(.+)/);
  if (worthMatch) {
    return worthMatch[1].replace(/(?:\$|₦|€|£|usd|ngn|gbp|eur|[\d,\.])+\s*/gi, '').trim().replace(/^(a|an|the)\s+/i, '').split(' for ')[0].trim() || 'Professional Service';
  }
  return 'Professional Service';
};

export const parseInvoiceDraftFromText = (input: string): ParsedInvoiceDraft => {
  const text = input.trim();
  const money = parseMoneyValue(text);
  const quantityMatch = text.match(/(\d+)\s*(pages?|items?|hours?|days?|units?)/i);
  const quantity = quantityMatch ? Number(quantityMatch[1]) : 1;
  const dueDate = parseDate(text);
  const clientName = parseClientName(text);
  const description = buildDescription(text);
  const notes = text
    .replace(/\s+/g, ' ')
    .replace(/\b(?:for|client|due|by|on|worth|invoice)\b/gi, '')
    .trim();

  return {
    clientName,
    description,
    quantity,
    unitPrice: money?.amount ?? undefined,
    currency: money?.currency,
    dueDate,
    notes: notes.length > 0 ? notes : undefined,
  };
};

export const generateItemFromText = (input: string): GeneratedInvoiceItem | null => {
  const text = input.trim();
  if (!text) return null;

  const draft = parseInvoiceDraftFromText(text);
  const rate = draft.unitPrice ?? 0;

  return {
    description: draft.description || 'Service',
    quantity: draft.quantity || 1,
    rate,
    amount: (draft.quantity || 1) * rate,
  };
};

export const suggestPricing = (description: string, currency: ParsedCurrency = 'NGN'): number => {
  const text = description.toLowerCase();
  const isUSD = currency === 'USD';
  const multiplier = isUSD ? 1 : 1500;

  if (text.includes('website')) return 250000 / (isUSD ? 1500 : 1);
  if (text.includes('logo')) return 50000 / (isUSD ? 1500 : 1);
  if (text.includes('consult')) return 75000 / (isUSD ? 1500 : 1);
  if (text.includes('photo')) return 100000 / (isUSD ? 1500 : 1);
  if (text.includes('app')) return 500000 / (isUSD ? 1500 : 1);
  if (text.includes('design')) return 80000 / (isUSD ? 1500 : 1);
  if (text.includes('content') || text.includes('write')) return 30000 / (isUSD ? 1500 : 1);
  return 50000 / multiplier;
};

export const generateDescription = (serviceType: string): string => {
  const templates: Record<string, string> = {
    website: 'Professional website design and development including responsive layout, SEO optimization, and deployment.',
    logo: 'Custom logo design with 3 initial concepts, 2 revision rounds, and final files in PNG, SVG, and PDF formats.',
    consulting: 'Expert consulting services including strategy session, detailed report, and follow-up recommendations.',
    default: 'Professional service delivery as agreed upon in the project scope and timeline.',
  };

  const key = Object.keys(templates).find((k) => serviceType.toLowerCase().includes(k)) ?? 'default';
  return templates[key];
};

export const generateBusinessInsights = (
  stats: { totalRevenue: number; pendingCount: number; overdueCount: number; paidCount: number }
): AIInsight[] => {
  const insights: AIInsight[] = [];

  if (stats.overdueCount > 0) {
    insights.push({
      type: 'warning',
      message: `You have ${stats.overdueCount} overdue invoice${stats.overdueCount > 1 ? 's' : ''}. Consider sending payment reminders.`,
    });
  }

  if (stats.pendingCount > stats.paidCount) {
    insights.push({
      type: 'tip',
      message: 'More invoices are pending than paid. Follow up with clients to improve cash flow.',
    });
  }

  if (stats.totalRevenue > 0) {
    insights.push({
      type: 'info',
      message: `Total revenue collected: ₦${stats.totalRevenue.toLocaleString()}. Keep up the great work!`,
    });
  }

  if (stats.paidCount === 0 && stats.pendingCount === 0) {
    insights.push({
      type: 'tip',
      message: 'Create your first invoice to start tracking your business revenue.',
    });
  }

  return insights;
};

export const callOpenAI = async (prompt: string): Promise<string | null> => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 300,
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
};

export const getAIAvailabilityMessage = (): string | null => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  if (!apiKey) {
    return 'AI assistance is running in offline mode. You can still use the built-in invoice helpers.';
  }
  return null;
};
