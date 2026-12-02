import { db } from '@/core/database/db';
import { Transaction, TransactionFilters, SortOption, DuplicateCheckResult } from '@/types';

export class TransactionRepository {
  async getAll(): Promise<Transaction[]> {
    return await db.transactions.orderBy('transactionDate').reverse().toArray();
  }

  async getById(id: string): Promise<Transaction | undefined> {
    return await db.transactions.get(id);
  }

  async create(transaction: Omit<Transaction, 'id'>): Promise<Transaction> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const newTransaction: Transaction = {
      ...transaction,
      id,
      createdAt: now,
      updatedAt: now,
      isUserVerified: true,
    };
    await db.transactions.add(newTransaction);
    return newTransaction;
  }

  async update(id: string, updates: Partial<Omit<Transaction, 'id' | 'updatedAt'>>): Promise<Transaction | null> {
    const existing = await db.transactions.get(id);
    if (!existing) return null;

    const updated: Transaction = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    await db.transactions.put(updated);
    return updated;
  }

  async delete(id: string): Promise<void> {
    await db.transactions.delete(id);
  }

  async bulkDelete(ids: string[]): Promise<void> {
    await db.transactions.bulkDelete(ids);
  }

  async clearAll(): Promise<void> {
    await db.transactions.clear();
  }

  async search(query: string): Promise<Transaction[]> {
    const all = await db.transactions.toArray();
    const lowerQuery = query.toLowerCase();
    return all.filter(t =>
      t.merchant.toLowerCase().includes(lowerQuery) ||
      (t.description && t.description.toLowerCase().includes(lowerQuery))
    );
  }

  async queryWithFilters(
    filters: TransactionFilters,
    sortOption: SortOption = 'newest',
    limit: number = 100,
    offset: number = 0
  ): Promise<{ transactions: Transaction[]; total: number }> {
    let allTransactions = await db.transactions.toArray();

    if (filters.searchQuery) {
      const lowerQuery = filters.searchQuery.toLowerCase();
      allTransactions = allTransactions.filter(t =>
        t.merchant.toLowerCase().includes(lowerQuery) ||
        (t.description && t.description.toLowerCase().includes(lowerQuery))
      );
    }

    if (filters.transactionType) {
      allTransactions = allTransactions.filter(t => t.transactionType === filters.transactionType);
    }

    if (filters.categoryId) {
      allTransactions = allTransactions.filter(t => t.categoryId === filters.categoryId);
    }

    if (filters.paymentMethod) {
      allTransactions = allTransactions.filter(t => t.paymentMethod === filters.paymentMethod);
    }

    if (filters.status) {
      allTransactions = allTransactions.filter(t => t.status === filters.status);
    }

    if (filters.dateFrom) {
      allTransactions = allTransactions.filter(t => new Date(t.transactionDate) >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      allTransactions = allTransactions.filter(t => new Date(t.transactionDate) <= filters.dateTo!);
    }

    const sorted = this.sortTransactions(allTransactions, sortOption);

    return {
      transactions: sorted.slice(offset, offset + limit),
      total: allTransactions.length
    };
  }

  private sortTransactions(transactions: Transaction[], sortOption: SortOption): Transaction[] {
    const sorted = [...transactions];
    switch (sortOption) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime());
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime());
      case 'highest':
        return sorted.sort((a, b) => b.amount - a.amount);
      case 'lowest':
        return sorted.sort((a, b) => a.amount - b.amount);
      default:
        return sorted;
    }
  }

  async checkDuplicate(transaction: Partial<Transaction>): Promise<DuplicateCheckResult> {
    if (!transaction.referenceId) {
      return { isDuplicate: false, confidence: 0 };
    }

    const existing = await db.transactions.where('referenceId').equals(transaction.referenceId).first();

    if (existing) {
      return {
        isDuplicate: true,
        reason: 'Same reference ID',
        confidence: 1
      };
    }

    return { isDuplicate: false, confidence: 0 };
  }

  async findPotentialDuplicates(transaction: Transaction): Promise<DuplicateCheckResult[]> {
    if (!transaction.referenceId) {
      const potential = await db.transactions
        .where('merchant')
        .equals(transaction.merchant)
        .and(t => Math.abs(t.amount - transaction.amount) < 0.01)
        .and(t => t.transactionType === transaction.transactionType)
        .and(t => Math.abs(new Date(t.transactionDate).getTime() - new Date(transaction.transactionDate).getTime()) < 86400000)
        .limit(5)
        .toArray();

      return potential.map(() => ({
        isDuplicate: true,
        reason: 'Similar transaction (amount, merchant, date)',
        confidence: 0.7
      }));
    }

    return [];
  }

  async count(): Promise<number> {
    return await db.transactions.count();
  }

  async getStats(): Promise<{
    total: number;
    completed: number;
    pending: number;
    failed: number;
  }> {
    const all = await db.transactions.toArray();
    return {
      total: all.length,
      completed: all.filter(t => t.status === 'completed').length,
      pending: all.filter(t => t.status === 'pending').length,
      failed: all.filter(t => t.status === 'failed').length,
    };
  }

  async bulkCreate(transactions: Omit<Transaction, 'id'>[]): Promise<{
    added: number;
    duplicates: number;
    errors: string[];
  }> {
    const now = new Date().toISOString();
    const results = { added: 0, duplicates: 0, errors: [] as string[] };
    const transactionsToInsert: Transaction[] = [];

    for (const t of transactions) {
      const isDuplicate = await this.checkDuplicate(t);
      if (isDuplicate.isDuplicate) {
        results.duplicates++;
        continue;
      }

      const id = crypto.randomUUID();
      transactionsToInsert.push({
        ...t,
        id,
        createdAt: now,
        updatedAt: now,
        isUserVerified: true,
      } as Transaction);
    }

    if (transactionsToInsert.length > 0) {
      try {
        await db.transactions.bulkAdd(transactionsToInsert);
        results.added = transactionsToInsert.length;
      } catch (error) {
        results.errors.push(error instanceof Error ? error.message : 'Unknown error during bulk insert');
      }
    }

    return results;
  }

  async findDeletedSince(date: Date): Promise<Transaction[]> {
    return await db.transactions.where('updatedAt').above(date.toISOString()).toArray();
  }
}

export const transactionRepository = new TransactionRepository();