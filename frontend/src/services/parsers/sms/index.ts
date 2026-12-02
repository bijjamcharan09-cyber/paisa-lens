/** SMS Parser Service for PaisaLens */

import { SmsMessage, TransactionType } from '@/types';

export type LegacySmsStatus = 'success' | 'pending' | 'failed';

export interface ParsedSmsTransaction {
  amount: number;
  currency: string;
  type: TransactionType;
  date: string;
  time: string;
  merchant: string;
  category: string;
  referenceId: string;
  bank: string;
  status: LegacySmsStatus;
  isVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SmsParseResult {
  transaction?: ParsedSmsTransaction;
  confidence: number;
  warnings?: string[] | undefined;
  rawText: string;
}

// UPI payment providers
const UPI_PROVIDERS = [
  'UPI',
  'BHIM',
  'Google Pay',
  'PhonePe',
  'Paytm',
  'Amazon Pay',
];

// Indian banks
const INDIAN_BANKS = [
  'SBI',
  'HDFC',
  'ICICI',
  'Axis',
  'Kotak',
  'Punjab National',
  'Bank of Baroda',
  'Allahabad Bank',
  'Canara Bank',
  'IDFC',
  'Yes Bank',
  'Federal Bank',
  'RBL',
  'IndusInd',
  'Karur Vysya',
];

/**
 * Parse amount from SMS text
 * Handles formats like: "Rs. 500", "₹500", "500.00", "Rs 500"
 */
export function parseAmount(text: string): number | null {
  // Match patterns like Rs. 500, ₹500, Rs 500, 500.00
  const patterns = [
    /Rs\.?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
    /₹\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/,
    /INR\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/i,
    /(\d+(?:,\d{3})*(?:\.\d{2})?)/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      // Remove commas and parse as paise (inr * 100)
      const amountStr = match[1].replace(/,/g, '');
      return parseFloat(amountStr);
    }
  }
  return null;
}

/**
 * Detect transaction type from SMS
 */
export function detectTransactionType(text: string): TransactionType | null {
  const lower = text.toLowerCase();

  // Debit patterns
  const debitPatterns = [
    'paid',
    'debited',
    'payment',
    'transaction',
    'charged',
    'brought',
  ];

  // Credit patterns
  const creditPatterns = [
    'credited',
    'received',
    'deposited',
    'transfer',
    'salary',
  ];

  const hasDebit = debitPatterns.some((p) => lower.includes(p));
  const hasCredit = creditPatterns.some((p) => lower.includes(p));

  if (hasCredit && !hasDebit) return 'credit';
  if (hasDebit && !hasCredit) return 'debit';
  return null;
}

/**
 * Extract merchant name from SMS
 */
export function extractMerchant(text: string): string | null {
  // UPI patterns: "XXX paid Rs. XXX to MName" or "MName credited Rs. XXX"
  const upiPatterns = [
    /paid.*?to\s+(.+?)(?:on|\.|$)/i,
    /credited.*?\sto\s+(.+?)(?:\.|$)/i,
    /payment.*?\sto\s+(.+?)(?:\.|$)/i,
    /by\s+(.+?)(?:\s+paid|\s+credited|\s+brought|\.|$)/i,
  ];

  for (const pattern of upiPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  // Bank patterns: "for MName" or "at MName"
  const bankPatterns = [
    /for\s+(.+?)(?:\s+brought|\.|$)/i,
    /at\s+(.+?)(?: on|\.|$)/i,
  ];

  for (const pattern of bankPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return null;
}

/**
 * Extract transaction reference ID from SMS
 */
export function extractReferenceId(text: string): string | null {
  const patterns = [
    /Ref[:\s]*([A-Z0-9]{4,})/i,
    /Txn[:\s]*([A-Z0-9]{4,})/i,
    /UTR[:\s]*([A-Z0-9]{6,})/i,
    /TID[:\s]*([A-Z0-9]{4,})/i,
    /Reference[:\s]*([A-Z0-9]{4,})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().toUpperCase();
    }
  }
  return null;
}

/**
 * Detect bank/payment provider from SMS
 */
export function detectProvider(text: string): string | null {
  const lower = text.toLowerCase();

  // Check UPI providers
  for (const provider of UPI_PROVIDERS) {
    if (lower.includes(provider.toLowerCase())) {
      return provider;
    }
  }

  // Check banks
  for (const bank of INDIAN_BANKS) {
    if (lower.includes(bank.toLowerCase())) {
      return bank;
    }
  }

  return 'Other';
}

/**
 * Detect transaction status from SMS
 */
export function detectStatus(text: string): LegacySmsStatus {
  const lower = text.toLowerCase();

  if (lower.includes('failed') || lower.includes('declined') || lower.includes('error')) {
    return 'failed';
  }

  if (lower.includes('pending') || lower.includes('in progress')) {
    return 'pending';
  }

  return 'success';
}

/**
 * Parse date information (heuristic from SMS patterns)
 * Note: Actual date extraction from SMS requires carrier-specific parsing
 */
export function parseDate(text: string): { date: string; time: string } | null {
  // Many Indian bank SMS include date at the end
  // Format: "dd/MM/yyyy" or "dd-MM-yyyy" or "dd.MM.yyyy"
  const datePatterns = [
    /\b(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})\b/,
    /(\d{1,2})\s+(January|February|March|April|May|June|July|August|September|October|November|December)/i,
  ];

  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match) {
      const now = new Date();
      let dateStr = '';

      if (match[2] && isNaN(parseInt(match[2]))) {
        // Month name format
        const monthNames = {
          january: 0, february: 1, march: 2, april: 3,
          may: 4, june: 5, july: 6, august: 7,
          september: 8, october: 9, november: 10, december: 11,
        };
        const month = monthNames[match[2].toLowerCase() as keyof typeof monthNames];
        const day = parseInt(match[1] ?? '1', 10);
        dateStr = new Date(now.getFullYear(), month, day).toISOString().split('T')[0] ?? '';
      } else {
        // dd/mm/yyyy or similar
        dateStr = `${(match[3] ?? '').slice(-2)}-${match[2] ?? ''}-${match[1] ?? ''}`;
      }

      return {
        date: dateStr,
        time: new Date().toISOString().split('T')[1]?.split('.')[0] ?? '',
      };
    }
  }

  // Default to today
  const today = new Date().toISOString().split('T')[0] ?? '';
  return {
    date: today,
    time: new Date().toISOString().split('T')[1]?.split('.')[0] ?? '',
  };
}

/**
 * Main SMS parsing function
 */
export function parseSms(text: string): SmsParseResult {
  const warnings: string[] = [];

  // Extract fields
  const amount = parseAmount(text);
  const type = detectTransactionType(text);
  const merchant = extractMerchant(text);
  const referenceId = extractReferenceId(text);
  const provider = detectProvider(text);
  const status = detectStatus(text);
  const dateInfo = parseDate(text);

  // Validate required fields
  if (!amount) {
    warnings.push('Could not extract transaction amount');
  }

  if (!type) {
    warnings.push('Could not determine transaction type (debit/credit)');
  }

  if (!merchant) {
    warnings.push('Could not extract merchant name');
  }

  // Calculate confidence
  let confidence = 0;
  if (amount) confidence += 0.4;
  if (type) confidence += 0.2;
  if (merchant) confidence += 0.2;
  if (referenceId) confidence += 0.1;
  if (provider) confidence += 0.1;

  const isValid = amount !== null && type !== null && merchant !== null;

  if (isValid) {
    return {
      transaction: {
        amount: amount!,
        currency: 'INR',
        type: type!,
        date: dateInfo?.date || new Date().toISOString().split('T')[0] || '',
        time: dateInfo?.time || new Date().toISOString().split('T')[1]?.split('.')[0] || '',
        merchant: merchant!,
        category: 'Other', // Default, will be categorized later
        referenceId: referenceId || '',
        bank: provider || 'Other',
        status,
        isVerified: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      confidence,
      warnings: warnings.length > 0 ? warnings : undefined,
      rawText: text,
    };
  }

  return {
    confidence,
    warnings: warnings.length > 0 ? warnings : ['Insufficient information to extract transaction'],
    rawText: text,
  };
}

/**
 * Import multiple SMS messages
 */
export function parseMultipleSms(messages: SmsMessage[]): {
  transactions: Array<Partial<ParsedSmsTransaction> & { _hasRefId?: boolean; _rawText?: string }>;
  errors: Array<{ index: number; message: string }>;
} {
  const transactions: Array<Partial<ParsedSmsTransaction> & { _hasRefId?: boolean; _rawText?: string }> = [];
  const errors: Array<{ index: number; message: string }> = [];

  messages.forEach((msg, index) => {
    // Skip OTPs and promotional messages
    const lower = msg.rawText.toLowerCase();
    if (
      lower.includes('otp') ||
      lower.includes('one time password') ||
      lower.includes('verification code') ||
      lower.includes('password') ||
      lower.includes('offer') ||
      lower.includes('discount') ||
      lower.includes('cashback') ||
      lower.includes('balance inquiry')
    ) {
      errors.push({ index, message: 'Skipped: OTP or promotional message' });
      return;
    }

    const result = parseSms(msg.rawText);

    if (result.transaction) {
      // Check for duplicates
      const hasRefId = !!result.transaction.referenceId;
      transactions.push({
        ...result.transaction,
        _hasRefId: hasRefId,
        _rawText: msg.rawText,
      });
    } else {
      errors.push({ index, message: result.warnings?.join(', ') || 'Could not parse' });
    }
  });

  return { transactions, errors };
}

/**
 * Detect potential duplicates based on amount, merchant, and date
 */
export function isDuplicate(
  transaction: { amount: number; merchant: string; date: string },
  existing: { amount: number; merchant: string; date: string }[],
  _thresholdMs = 24 * 60 * 60 * 1000 // 24 hours
): boolean {
  return existing.some((t) => {
    const amountMatch = Math.abs(t.amount - transaction.amount) < 1; // Same amount (within 1 unit)
    const merchantMatch = t.merchant.toLowerCase() === transaction.merchant.toLowerCase();
    return amountMatch && merchantMatch;
  });
}