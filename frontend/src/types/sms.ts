export interface SmsTransaction {
  amount: number;
  currency: string;
  type: 'debit' | 'credit';
  merchant: string | null;
  transactionDate: string;
  transactionTime: string | null;
  referenceId: string | null;
  provider: string;
  paymentMethod: 'UPI' | 'Bank' | 'Cash' | 'Other';
  status: 'completed' | 'pending' | 'failed' | 'in_progress';
}

export interface SmsParseResult {
  success: boolean;
  transaction?: SmsTransaction;
  error?: string;
  confidence: number;
  warnings: string[];
  rawText: string;
}

export interface SmsClassification {
  type:
    | 'valid_debit'
    | 'valid_credit'
    | 'pending_transaction'
    | 'failed_transaction'
    | 'promotional'
    | 'otp_security'
    | 'balance_inquiry'
    | 'non_transaction'
    | 'unknown';
  confidence: number;
}

export interface SmsFileContent {
  messages: string[];
  format: 'txt' | 'csv' | 'xml';
}

export interface ImportSummary {
  totalMessages: number;
  validTransactions: number;
  successfullyImported: number;
  confirmedDuplicatesSkipped: number;
  potentialDuplicatesReviewed: number;
  failedImports: number;
  ignoredPromotionalMessages: number;
  invalidMessages: number;
  warnings: string[];
}

export type Provider = 'phonepe' | 'gpay' | 'paytm' | 'icici' | 'hdfc' | 'sbi' | 'rbi' | 'generic_upi' | 'generic_bank';

export interface ParsedSmsData {
  rawText: string;
  transaction: SmsTransaction | null;
  classification: SmsClassification;
  provider: Provider;
  normalizationNotes: string[];
}