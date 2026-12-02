import { Transaction, PaymentMethod, TransactionType, TransactionStatus } from '@/types';

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class TransactionValidator {
  private static readonly MIN_AMOUNT = 0.01;
  private static readonly MAX_AMOUNT = 999999999.99;

  static validate(transaction: Partial<Transaction>): ValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    if (!transaction.amount || typeof transaction.amount !== 'number') {
      errors.push('Amount is required and must be a number');
    } else if (isNaN(transaction.amount)) {
      errors.push('Amount must be a valid number');
    } else if (transaction.amount <= 0) {
      errors.push('Amount must be greater than zero');
    } else if (transaction.amount < this.MIN_AMOUNT) {
      errors.push(`Amount must be at least ${this.MIN_AMOUNT}`);
    } else if (transaction.amount > this.MAX_AMOUNT) {
      errors.push(`Amount cannot exceed ${this.MAX_AMOUNT}`);
    }

    if (!transaction.merchant || transaction.merchant.trim().length === 0) {
      errors.push('Merchant is required');
    } else if (transaction.merchant.length > 255) {
      errors.push('Merchant name cannot exceed 255 characters');
    }

    if (!transaction.transactionType) {
      errors.push('Transaction type is required');
    } else if (!['debit', 'credit'].includes(transaction.transactionType)) {
      errors.push('Transaction type must be "debit" or "credit"');
    }

    if (!transaction.paymentMethod) {
      errors.push('Payment method is required');
    } else if (!['UPI', 'Bank', 'Cash', 'Other'].includes(transaction.paymentMethod)) {
      errors.push('Payment method must be UPI, Bank, Cash, or Other');
    }

    if (!transaction.transactionDate) {
      errors.push('Transaction date is required');
    } else {
      const date = new Date(transaction.transactionDate);
      if (isNaN(date.getTime())) {
        errors.push('Transaction date must be a valid date');
      } else {
        const now = new Date();
        if (date > now) {
          errors.push('Transaction date cannot be in the future');
        }
        const minDate = new Date('1900-01-01');
        if (date < minDate) {
          errors.push('Transaction date is too old');
        }
      }
    }

    if (!transaction.status) {
      errors.push('Transaction status is required');
    } else if (!['completed', 'pending', 'failed'].includes(transaction.status)) {
      errors.push('Status must be completed, pending, or failed');
    }

    if (!transaction.currency) {
      warnings.push('Currency not specified, defaulting to INR');
    }

    if (transaction.description && transaction.description.length > 1000) {
      errors.push('Description cannot exceed 1000 characters');
    }

    if (transaction.referenceId && transaction.referenceId.length > 100) {
      errors.push('Reference ID cannot exceed 100 characters');
    }

    if (transaction.provider && transaction.provider.length > 100) {
      errors.push('Provider cannot exceed 100 characters');
    }

    if (transaction.confidence !== undefined) {
      if (transaction.confidence < 0 || transaction.confidence > 1) {
        errors.push('Confidence must be between 0 and 1');
      }
    }

    return {
      isValid: errors.length === 0,
      errors,
      warnings
    };
  }

  static validateForImport(transaction: Partial<Transaction>): ValidationResult {
    const result = this.validate(transaction);

    if (transaction.amount !== undefined && transaction.amount < this.MIN_AMOUNT) {
      result.warnings.push(`Amount ${transaction.amount} is below minimum threshold ${this.MIN_AMOUNT}`);
    }

    return result;
  }

  static validateBatch(transactions: Partial<Transaction>[]): ValidationResult {
    const allErrors: string[] = [];
    const allWarnings: string[] = [];

    transactions.forEach((t, index) => {
      const result = this.validate(t);
      result.errors.forEach(e => allErrors.push(`Transaction ${index + 1}: ${e}`));
      result.warnings.forEach(w => allWarnings.push(`Transaction ${index + 1}: ${w}`));
    });

    return {
      isValid: allErrors.length === 0,
      errors: allErrors,
      warnings: allWarnings
    };
  }
}

export const validateTransaction = (transaction: Partial<Transaction>): ValidationResult => {
  return TransactionValidator.validate(transaction);
};

export const validateAmount = (amount: number): { isValid: boolean; error?: string } => {
  if (amount <= 0) {
    return { isValid: false, error: 'Amount must be greater than zero' };
  }
  if (isNaN(amount)) {
    return { isValid: false, error: 'Amount must be a valid number' };
  }
  if (amount < 0.01) {
    return { isValid: false, error: 'Amount must be at least 0.01' };
  }
  return { isValid: true };
};

export const validateDate = (date: string): { isValid: boolean; error?: string } => {
  if (!date) {
    return { isValid: false, error: 'Date is required' };
  }
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) {
    return { isValid: false, error: 'Invalid date format' };
  }
  const now = new Date();
  if (parsed > now) {
    return { isValid: false, error: 'Date cannot be in the future' };
  }
  return { isValid: true };
};