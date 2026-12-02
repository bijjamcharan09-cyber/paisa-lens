import { parseSms } from '@/parsers/sms/smsParser';
import { SmsTransaction, SmsParseResult, ImportSummary, SmsFileContent } from '@/types/sms';
import { FileReaderService } from '@/services/parsers/fileReaderService';
import { db } from '@/core/database/db';
import { Transaction } from '@/types';
import { validateTransaction } from '@/services/validators/transactionValidator';

export class SmsImportService {
  private static readonly BATCH_SIZE = 50;

  static async importFromFile(file: File): Promise<ImportSummary> {
    try {
      const fileContent = await FileReaderService.readFile(file);
      return this.importMessages(fileContent.messages);
    } catch (error) {
      console.error('File import error:', error);
      return {
        totalMessages: 0,
        validTransactions: 0,
        successfullyImported: 0,
        confirmedDuplicatesSkipped: 0,
        potentialDuplicatesReviewed: 0,
        failedImports: 0,
        ignoredPromotionalMessages: 0,
        invalidMessages: 0,
        warnings: [error instanceof Error ? error.message : 'Unknown error during file import'],
      };
    }
  }

  static async importFromText(text: string): Promise<SmsParseResult> {
    const messages = text.split(/\n\n+|\r\n\r\n+|•/).filter((t) => t.trim().length > 0);

    if (messages.length > 1) {
      throw new Error('Multiple SMS messages detected. Use importFromFile for multiple messages.');
    }

    return parseSms(text.trim());
  }

  static async importMessages(messages: string[]): Promise<ImportSummary> {
    const parsedResults = messages.map((msg) => ({
      original: msg,
      parseResult: parseSms(msg),
    }));

    const validResults = parsedResults.filter((r) => r.parseResult.success);
    const invalidResults = parsedResults.filter((r) => !r.parseResult.success);

    const promotionalCount = parsedResults.filter(
      (r) => !r.parseResult.success && r.parseResult.error?.includes('Promotional')
    ).length;

    const otpCount = parsedResults.filter(
      (r) => !r.parseResult.success && r.parseResult.error?.includes('OTP')
    ).length;

    let importCount = 0;
    let duplicateCount = 0;
    let potentialDuplicateCount = 0;
    const warnings: string[] = [];

    await db.transaction('rw', db.transactions, async () => {
      for (const { parseResult } of validResults) {
        if (!parseResult.transaction) continue;

        try {
          const transaction = parseResult.transaction;

          const isDuplicate = await this.checkForDuplicates(transaction);
          if (isDuplicate.isDuplicate) {
            if (isDuplicate.isConfirmed) {
              duplicateCount++;
            } else {
              potentialDuplicateCount++;
            }
            continue;
          }

          const dbTransaction = this.convertToDbTransaction(transaction);
          await db.transactions.add(dbTransaction);
          importCount++;
        } catch (error) {
          console.error('Failed to import transaction:', error);
          warnings.push(`Failed to import transaction: ${error instanceof Error ? error.message : String(error)}`);
        }
      }
    });

    return {
      totalMessages: messages.length,
      validTransactions: validResults.length,
      successfullyImported: importCount,
      confirmedDuplicatesSkipped: duplicateCount,
      potentialDuplicatesReviewed: potentialDuplicateCount,
      failedImports: invalidResults.filter((r) => !r.parseResult.success).length,
      ignoredPromotionalMessages: promotionalCount,
      invalidMessages: otpCount + invalidResults.length - promotionalCount - otpCount,
      warnings,
    };
  }

  private static async checkForDuplicates(transaction: SmsTransaction): Promise<{ isDuplicate: boolean; isConfirmed: boolean }> {
    if (transaction.referenceId) {
      const existing = await db.transactions.where('referenceId').equals(transaction.referenceId).first();
      if (existing) {
        return { isDuplicate: true, isConfirmed: true };
      }
    }

    const potentialDuplicates = await db.transactions
      .where('merchant')
      .equals(transaction.merchant)
      .and((t) => t.amount === transaction.amount && t.transactionDate === transaction.transactionDate)
      .toArray();

    if (potentialDuplicates.length > 0) {
      return { isDuplicate: true, isConfirmed: false };
    }

    return { isDuplicate: false, isConfirmed: false };
  }

  private static convertToDbTransaction(transaction: SmsTransaction): Transaction {
    const now = new Date().toISOString();

    return {
      id: crypto.randomUUID(),
      amount: transaction.amount,
      currency: transaction.currency,
      merchant: transaction.merchant || 'Unknown',
      description: '',
      transactionDate: transaction.transactionDate,
      transactionTime: transaction.transactionTime || '',
      referenceId: transaction.referenceId || '',
      provider: transaction.provider,
      paymentMethod: transaction.paymentMethod,
      transactionType: transaction.type,
      status: transaction.status,
      isUserVerified: true,
      categoryId: '',
      createdAt: now,
      updatedAt: now,
      source: 'sms',
      confidence: 0.85,
    };
  }

  static getSampleSmsMessages(): string[] {
    return [
      'Your A/c XX1234 is debited by Rs.450.00 on 02-Dec-2026 towards UPI payment to SWIGGY. Ref No 123456789012. UPI ID: swiggy@paytm',
      'Your A/c XX5678 is credited with Rs.2500.00 on 02-Dec-2026 from UPI payment. Ref No UPITRN20261202123456. UPI ID: john.doe@oksbi',
      'Your A/c XX9999 is debited by Rs.1250.00 on 01-Dec-2026 towards Amazon Pay. Order ID AMZ1234567890. Payment successful.',
      'Your A/c XX1111 is debited by ₹850.00 on 02-Dec-2026 towards ZOMATO. Ref No ZOM2026DEC001. Payment via UPI.',
      'Your A/c XX2222 is credited with INR 5000.00 on 29-Nov-2026. UTR No: UPI20261129ABCD1234.',
      'Your A/c XX3333 is debited by Rs.220.00 on 02-Dec-2026 towards DMART. Transaction pending.',
      'Your A/c balance is Rs. 45,678.00. This is not a transaction message.',
      'OTP for your transaction is 123456. Do not share this with anyone.',
      'Congratulations! You have won a cashback offer of ₹500. Click here to claim.',
      'Your A/c XX4444 is debited by Rs.7500.00 on 02-Dec-2026 towards Rent payment. Transaction failed due to insufficient funds.',
      'Your A/c XX5555 is debited by Rs.3200.00 on 31-Nov-2026 towards FLIPKART. Order ID FLK3456789. Delivery: 05-Dec-2026.',
      'Your A/c XX6666 is credited with Rs.15000.00 on 01-Dec-2026 from salary credit. UTR: SAL2026DEC001.',
    ];
  }
}