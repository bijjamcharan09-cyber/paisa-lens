import {
  TRANSACTION_TYPE_PATTERNS,
  STATUS_PATTERNS,
  BALANCE_INQUIRY_PATTERNS,
  OTP_PATTERNS,
  PROMOTIONAL_PATTERNS,
} from './smsPatterns';

export function validateSmsContent(text: string): {
  isValid: boolean;
  issues: string[];
  warnings: string[];
} {
  const issues: string[] = [];
  const warnings: string[] = [];

  if (!text || text.trim().length < 10) {
    issues.push('SMS text too short');
    return { isValid: false, issues, warnings };
  }

  for (const pattern of BALANCE_INQUIRY_PATTERNS) {
    if (pattern.test(text)) {
      return {
        isValid: false,
        issues: ['Balance inquiry message - no transaction to import'],
        warnings: [],
      };
    }
  }

  for (const pattern of OTP_PATTERNS) {
    if (pattern.test(text)) {
      return {
        isValid: false,
        issues: ['OTP/security message'],
        warnings: [],
      };
    }
  }

  for (const pattern of PROMOTIONAL_PATTERNS) {
    if (pattern.test(text)) {
      return {
        isValid: false,
        issues: ['Promotional message'],
        warnings: [],
      };
    }
  }

  return { isValid: true, issues, warnings };
}

export function hasTransactionIndicators(text: string): boolean {
  const debitPatterns = TRANSACTION_TYPE_PATTERNS.debit;
  const creditPatterns = TRANSACTION_TYPE_PATTERNS.credit;

  for (const pattern of debitPatterns) {
    if (pattern.test(text)) return true;
  }

  for (const pattern of creditPatterns) {
    if (pattern.test(text)) return true;
  }

  return false;
}

export function determineTransactionType(text: string): 'debit' | 'credit' | null {
  const lower = text.toLowerCase();

  for (const pattern of TRANSACTION_TYPE_PATTERNS.debit) {
    if (pattern.test(text)) return 'debit';
  }

  for (const pattern of TRANSACTION_TYPE_PATTERNS.credit) {
    if (pattern.test(text)) return 'credit';
  }

  if (lower.includes('debit') || lower.includes('paid') || lower.includes('sent')) {
    return 'debit';
  }

  if (lower.includes('credit') || lower.includes('received') || lower.includes('income')) {
    return 'credit';
  }

  return null;
}

export function determineStatus(text: string): 'completed' | 'pending' | 'failed' | 'in_progress' {
  const lower = text.toLowerCase();

  for (const pattern of STATUS_PATTERNS.failed) {
    if (pattern.test(text)) return 'failed';
  }

  for (const pattern of STATUS_PATTERNS.pending) {
    if (pattern.test(text)) return 'pending';
  }

  for (const pattern of STATUS_PATTERNS.completed) {
    if (pattern.test(text)) return 'completed';
  }

  return 'completed';
}