import { normalizeMerchant } from './smsPatterns';

export function normalizeSmsText(text: string): string {
  let normalized = text;

  normalized = normalized.replace(/\s+/g, ' ').trim();

  normalized = normalized.replace(/\brs\.?/gi, 'Rs.');
  normalized = normalized.replace(/\binr/gi, 'INR');

  return normalized;
}

export interface NormalizedSms {
  original: string;
  normalized: string;
  merchant: string | null;
  amount: number;
  currency: string;
  date: string | null;
  time: string | null;
  type: 'debit' | 'credit';
  provider: string;
  referenceId: string | null;
  status: 'completed' | 'pending' | 'failed' | 'in_progress';
}

export function normalizeTransaction(
  merchant: string | null,
  amount: number,
  currency: string,
  date: string | null,
  time: string | null,
  type: 'debit' | 'credit',
  provider: string,
  referenceId: string | null,
  status: 'completed' | 'pending' | 'failed' | 'in_progress'
): NormalizedSms {
  const normalizedMerchant = merchant ? normalizeMerchant(merchant) : null;

  return {
    original: '',
    normalized: '',
    merchant: normalizedMerchant,
    amount,
    currency: currency.replace(/[₹]/g, '₹'),
    date,
    time,
    type,
    provider,
    referenceId,
    status,
  };
}