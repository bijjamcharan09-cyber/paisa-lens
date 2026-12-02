import { AMOUNT_PATTERNS, CURRENCY_SYMBOLS } from './smsPatterns';

export function extractAmount(text: string): { amount: number; currency: string } | null {
  text = text.replace(/\s+/g, ' ').trim();

  for (const pattern of AMOUNT_PATTERNS) {
    const match = text.match(pattern);
    if (match && match[1]) {
      let amountStr = match[1];
      amountStr = amountStr.replace(/,/g, '');

      const amount = parseFloat(amountStr);
      if (!isNaN(amount) && amount > 0) {
        const currencyMatch = text.match(new RegExp(`(${CURRENCY_SYMBOLS.join('|')})`, 'i'));
        const currency = currencyMatch?.[1] ? currencyMatch[1].toUpperCase() : '₹';

        return { amount, currency };
      }
    }
  }

  const amountPattern = /\b(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)\b/g;
  let match;
  const candidates: number[] = [];

  while ((match = amountPattern.exec(text)) !== null) {
    if (!match[1]) continue;
    const val = parseFloat(match[1].replace(/,/g, ''));
    if (val > 0 && val < 10000000) {
      candidates.push(val);
    }
  }

  if (candidates.length > 0) {
    const sorted = candidates.sort((a, b) => b - a);

    const amountMatch = text.match(/\b(?:rs\.?|inr|₹)\s*\d+/i);
    if (amountMatch && sorted[0] !== undefined) {
      return {
        amount: sorted[0],
        currency: '₹',
      };
    }
  }

  return null;
}

export function parseAmountString(amountStr: string): number | null {
  if (!amountStr) return null;

  let cleaned = amountStr.replace(/[^\d.,]/g, '');
  cleaned = cleaned.replace(/,/g, '');

  const decimalIndex = cleaned.lastIndexOf('.');
  if (decimalIndex > 0 && cleaned.length - decimalIndex === 2) {
    return parseFloat(cleaned);
  }

  return parseFloat(cleaned);
}