import {
  extractAmount,
  extractDate,
  determineTransactionType,
  determineStatus,
  TRANSACTION_TYPE_PATTERNS,
  MERCHANT_PATTERNS,
} from '../sms';
import { SmsTransaction } from '@/types/sms';

export function parseGenericBankSms(text: string): SmsTransaction | null {
  text = text.trim();

  const amountResult = extractAmount(text);
  if (!amountResult) return null;

  const dateResult = extractDate(text);

  const type = determineTransactionType(text);
  if (!type) return null;

  const status = determineStatus(text);

  let merchant: string | null = null;
  for (const pattern of MERCHANT_PATTERNS) {
    const match = text.match(pattern);
    if (match && match[1]) {
      merchant = match[1].trim();
      break;
    }
  }

  const referenceMatch = text.match(/\b(?:ref\.?\s*no\.?|utr\s*no\.?|id)\s*:?\s*(\d{6,})?/i);
  const referenceId = referenceMatch ? referenceMatch[1].trim() : null;

  return {
    amount: amountResult.amount,
    currency: amountResult.currency,
    type,
    merchant,
    transactionDate: dateResult?.date || new Date().toISOString().split('T')[0],
    transactionTime: dateResult?.time || null,
    referenceId,
    provider: 'generic_bank',
    paymentMethod: 'Bank',
    status,
  };
}