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

const parseNairaAmount = (text: string): number | null => {
  const nairaMatch = text.match(/₦\s*([\d,]+(?:\.\d+)?)/i) || text.match(/([\d,]+(?:\.\d+)?)\s*(?:naira|ngn)/i);
  if (nairaMatch) return Number(nairaMatch[1].replace(/,/g, ''));
  return null;
};

const parseDollarAmount = (text: string): number | null => {
  const dollarMatch = text.match(/\$\s*([\d,]+(?:\.\d+)?)/i) || text.match(/([\d,]+(?:\.\d+)?)\s*(?:usd|dollars?)/i);
  if (dollarMatch) return Number(dollarMatch[1].replace(/,/g, ''));
  return null;
};

export const generateItemFromText = (input: string): GeneratedInvoiceItem | null => {
  const text = input.trim().toLowerCase();
  if (!text) return null;

  const amount = parseNairaAmount(input) ?? parseDollarAmount(input) ?? null;

  let description = 'Service';
  if (text.includes('website')) description = 'Website Design';
  else if (text.includes('logo')) description = 'Logo Design';
  else if (text.includes('consult')) description = 'Consulting Services';
  else if (text.includes('photo')) description = 'Photography Services';
  else if (text.includes('video')) description = 'Video Production';
  else if (text.includes('app')) description = 'App Development';
  else if (text.includes('design')) description = 'Design Services';
  else if (text.includes('develop')) description = 'Development Services';
  else if (text.includes('write') || text.includes('content')) description = 'Content Writing';
  else if (text.includes('market')) description = 'Marketing Services';

  const worthMatch = text.match(/worth\s+(.+)/);
  if (worthMatch && !text.includes('website') && !text.includes('logo')) {
    description = worthMatch[1]
      .replace(/₦[\d,]+/g, '')
      .replace(/\$[\d,]+/g, '')
      .replace(/[\d,]+/g, '')
      .trim()
      .replace(/^(a|an|the)\s+/i, '')
      .split(' for ')[0]
      .trim();

    if (description) {
      description = description.charAt(0).toUpperCase() + description.slice(1);
    }
  }

  const quantityMatch = text.match(/(\d+)\s*(pages?|items?|hours?|days?|units?)/);
  const quantity = quantityMatch ? Number(quantityMatch[1]) : 1;

  const rate = amount ?? 0;

  return {
    description: description || 'Service',
    quantity,
    rate,
    amount: quantity * rate,
  };
};

export const suggestPricing = (description: string, currency: 'NGN' | 'USD' = 'NGN'): number => {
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
