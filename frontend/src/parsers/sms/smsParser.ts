import { extractAmount } from './smsAmountParser';
import { extractDate } from './smsDateParser';
import {
  determineTransactionType,
  determineStatus,
  validateSmsContent,
  hasTransactionIndicators,
} from './smsValidator';
import {
  MERCHANT_PATTERNS,
  REFERENCE_ID_PATTERNS,
  PROVIDER_PATTERNS,
} from './smsPatterns';
import { SmsTransaction, SmsParseResult, SmsClassification, Provider } from '@/types/sms';

export function classifySms(text: string): SmsClassification {
  for (const pattern of PROVIDER_PATTERNS.phonepe ?? []) {
    if (pattern.test(text)) {
      return { type: 'valid_debit', confidence: 0.9 };
    }
  }

  for (const pattern of PROVIDER_PATTERNS.generic_upi ?? []) {
    if (pattern.test(text)) {
      return { type: 'valid_debit', confidence: 0.85 };
    }
  }

  const amountResult = extractAmount(text);
  if (!amountResult) {
    return { type: 'unknown', confidence: 0.3 };
  }

  const type = determineTransactionType(text);
  if (type) {
    const status = determineStatus(text);
    if (status === 'failed') {
      return { type: 'failed_transaction', confidence: 0.9 };
    }
    if (status === 'pending') {
      return { type: 'pending_transaction', confidence: 0.85 };
    }
    return { type: 'valid_debit', confidence: 0.9 };
  }

  return { type: 'unknown', confidence: 0.4 };
}

export function identifyProvider(text: string): Provider {
  const lower = text.toLowerCase();

  if (lower.includes('phonepe') || lower.includes('paytm mobile')) {
    return 'phonepe';
  }

  if (lower.includes('gpay') || lower.includes('google pay')) {
    return 'gpay';
  }

  if (lower.includes('paytm')) {
    return 'paytm';
  }

  if (lower.includes('icici')) {
    return 'icici';
  }

  if (lower.includes('hdfc')) {
    return 'hdfc';
  }

  if (lower.includes('sbi')) {
    return 'sbi';
  }

  if (lower.includes('upi')) {
    return 'generic_upi';
  }

  return 'generic_bank';
}

export function parseSms(text: string): SmsParseResult {
  const trimmed = text.trim();
  const validation = validateSmsContent(trimmed);

  if (!validation.isValid) {
    return {
      success: false,
      error: validation.issues.join(', '),
      confidence: 0,
      warnings: validation.warnings,
      rawText: trimmed,
    };
  }

  if (!hasTransactionIndicators(trimmed)) {
    return {
      success: false,
      error: 'No transaction indicators found',
      confidence: 0.3,
      warnings: validation.warnings,
      rawText: trimmed,
    };
  }

  const amountResult = extractAmount(trimmed);
  if (!amountResult) {
    return {
      success: false,
      error: 'Could not extract transaction amount',
      confidence: 0.2,
      warnings: validation.warnings,
      rawText: trimmed,
    };
  }

  const dateResult = extractDate(trimmed);
  if (!dateResult || !dateResult.date) {
    return {
      success: false,
      error: 'Could not extract transaction date',
      confidence: 0.4,
      warnings: ['Date not confidently extracted - please verify'],
      rawText: trimmed,
    };
  }

  const type = determineTransactionType(trimmed);
  if (!type) {
    return {
      success: false,
      error: 'Could not determine transaction type',
      confidence: 0.3,
      warnings: validation.warnings,
      rawText: trimmed,
    };
  }

  const status = determineStatus(trimmed);

  let merchant: string | null = null;
  for (const pattern of MERCHANT_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      merchant = match[1].trim();
      break;
    }
  }

  let referenceId: string | null = null;
  for (const pattern of REFERENCE_ID_PATTERNS) {
    const match = trimmed.match(pattern);
    if (match && match[1]) {
      referenceId = match[1].trim();
      break;
    }
  }

  const provider = identifyProvider(trimmed);

  let paymentMethod: 'UPI' | 'Bank' | 'Cash' | 'Other' = 'Bank';
  if (provider === 'phonepe' || provider === 'gpay' || provider === 'paytm' || provider === 'generic_upi') {
    paymentMethod = 'UPI';
  }

  const transaction: SmsTransaction = {
    amount: amountResult.amount,
    currency: amountResult.currency,
    type,
    merchant,
    transactionDate: dateResult.date,
    transactionTime: dateResult.time,
    referenceId,
    provider,
    paymentMethod,
    status,
  };

  const warnings: string[] = [];
  if (!merchant) {
    warnings.push('Merchant not identified');
  }
  if (!referenceId) {
    warnings.push('Reference ID not found');
  }

  return {
    success: true,
    transaction,
    confidence: 0.85,
    warnings,
    rawText: trimmed,
  };
}

export function parseMultipleSms(messages: string[]): SmsParseResult[] {
  return messages.map((msg) => parseSms(msg));
}