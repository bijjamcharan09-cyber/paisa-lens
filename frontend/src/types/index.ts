export type TransactionType = 'debit' | 'credit';

export type TransactionStatus = 'completed' | 'pending' | 'failed';

export type PaymentMethod = 'UPI' | 'Bank' | 'Cash' | 'Other';

export type Theme = 'light' | 'dark';

export type Source = 'manual' | 'sms_import' | 'csv_import' | 'xml_import';

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  isDefault: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  amount: number;
  currency: string;
  transactionType: TransactionType;
  merchant: string;
  description?: string;
  categoryId?: string;
  transactionDate: string;
  referenceId?: string;
  paymentMethod: PaymentMethod;
  provider?: string;
  status: TransactionStatus;
  source: Source;
  confidence?: number;
  isUserVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MerchantMapping {
  id: string;
  normalizedMerchant: string;
  categoryId: string;
  source: string;
  createdAt: string;
  updatedAt: string;
}

export interface SmsMessage {
  rawText: string;
  sender?: string;
  timestamp?: Date;
  parsedAt: Date;
}

export interface CategoryResult {
  category: string;
  confidence: number;
  merchant?: string;
  reason?: string;
  model?: string;
  processingTime?: number;
}

export interface SmsParseResult {
  transaction?: Omit<Transaction, 'id' | 'isUserVerified' | 'createdAt' | 'updatedAt'>;
  confidence: number;
  extractedFields: {
    amount?: number;
    merchant?: string;
    date?: Date;
    time?: Date;
    referenceId?: string;
    status?: TransactionStatus;
  };
  warnings?: string[];
  rawText: string;
}

export interface Settings {
  theme: Theme;
  language: string;
  currency: string;
  aiEnabled: boolean;
  webgpuEnabled: boolean;
  lastBackup: string;
  autoCategorize: boolean;
  notifications: boolean;
  confirmBeforeDelete: boolean;
  showTutorial: boolean;
}

export interface ModelInfo {
  id: string;
  name: string;
  version: string;
  path: string;
  size: number;
  quantized: boolean;
  lastUsed: string;
  lastInferenceTime: number;
  downloadProgress?: number;
  error?: string;
}

export interface AnalysisResult {
  totalExpenses: number;
  totalIncome: number;
  netCashFlow: number;
  monthlySpending: Record<string, number>;
  categorySpending: Record<string, number>;
  topMerchants: Array<{ merchant: string; amount: number; category: string }>;
  dailyTrends: Array<{ date: string; amount: number; type: TransactionType }>;
  uncategorizedCount: number;
}

export interface DateRange {
  from: Date;
  to: Date;
}

export type ExportFormat = 'json' | 'csv' | 'pdf';

export interface ImportResult {
  success: boolean;
  imported: number;
  duplicates: number;
  errors: Array<{ line: number; message: string }>;
}

export interface TransactionFilters {
  searchQuery?: string;
  transactionType?: TransactionType;
  categoryId?: string;
  paymentMethod?: PaymentMethod;
  status?: TransactionStatus;
  dateFrom?: Date;
  dateTo?: Date;
}

export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';

export interface DuplicateCheckResult {
  isDuplicate: boolean;
  reason?: string;
  confidence: number;
}