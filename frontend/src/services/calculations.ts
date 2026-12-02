import { Transaction, Category, AnalysisResult, TransactionType, TransactionStatus } from '@/types';

export class FinancialCalculator {
  private static INR_PAISA_MULTIPLIER = 100;

  static toPaise(amountInRupees: number): number {
    return Math.round(amountInRupees * this.INR_PAISA_MULTIPLIER);
  }

  static fromPaise(paise: number): number {
    return paise / this.INR_PAISA_MULTIPLIER;
  }

  static formatINR(amount: number): string {
    const paise = this.toPaise(amount);
    const rupees = Math.abs(Math.floor(paise / this.INR_PAISA_MULTIPLIER));
    const paiseValue = Math.abs(paise % this.INR_PAISA_MULTIPLIER);

    const formattedRupees = rupees.toLocaleString('en-IN');

    if (paiseValue === 0) {
      return `₹${formattedRupees}`;
    }

    const paiseFormatted = paiseValue.toString().padStart(2, '0');
    return `₹${formattedRupees}.${paiseFormatted}`;
  }

  static formatINRWithSymbol(amount: number): string {
    return this.formatINR(amount);
  }

  static calculateTotal(transactions: Transaction[], type?: TransactionType, excludeFailed: boolean = true): number {
    const filtered = transactions.filter(t => {
      if (excludeFailed && t.status === 'failed') {
        return false;
      }
      if (type && t.transactionType !== type) {
        return false;
      }
      return t.status === 'completed';
    });

    return filtered.reduce((sum, t) => sum + t.amount, 0);
  }

  static calculateTotalDebits(transactions: Transaction[]): number {
    return this.calculateTotal(transactions, 'debit');
  }

  static calculateTotalCredits(transactions: Transaction[]): number {
    return this.calculateTotal(transactions, 'credit');
  }

  static calculateNetCashFlow(transactions: Transaction[]): number {
    const credits = this.calculateTotalCredits(transactions);
    const debits = this.calculateTotalDebits(transactions);
    return credits - debits;
  }

  static calculateCategoryTotals(transactions: Transaction[]): Map<string, number> {
    const totals = new Map<string, number>();

    const validTransactions = transactions.filter(t => t.status === 'completed');

    for (const t of validTransactions) {
      const current = totals.get(t.categoryId || 'other') || 0;
      totals.set(t.categoryId || 'other', current + t.amount);
    }

    return totals;
  }

  static calculateDailyExpenses(transactions: Transaction[], days: number = 30): Map<string, number> {
    const totals = new Map<string, number>();
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const expenses = transactions.filter(t =>
      t.transactionType === 'debit' &&
      t.status === 'completed' &&
      new Date(t.transactionDate) >= cutoffDate
    );

    for (const t of expenses) {
      const date = new Date(t.transactionDate).toISOString().split('T')[0];
      const current = totals.get(date) || 0;
      totals.set(date, current + t.amount);
    }

    return totals;
  }

  static calculateWeeklyExpenses(transactions: Transaction[]): Map<string, number> {
    const totals = new Map<string, number>();

    const expenses = transactions.filter(t =>
      t.transactionType === 'debit' &&
      t.status === 'completed'
    );

    for (const t of expenses) {
      const date = new Date(t.transactionDate);
      const weekStart = new Date(date);
      weekStart.setDate(date.getDate() - date.getDay());
      const weekKey = weekStart.toISOString().split('T')[0];

      const current = totals.get(weekKey) || 0;
      totals.set(weekKey, current + t.amount);
    }

    return totals;
  }

  static calculateMonthlyExpenses(transactions: Transaction[]): Map<string, number> {
    const totals = new Map<string, number>();

    const expenses = transactions.filter(t =>
      t.transactionType === 'debit' &&
      t.status === 'completed'
    );

    for (const t of expenses) {
      const date = new Date(t.transactionDate);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

      const current = totals.get(monthKey) || 0;
      totals.set(monthKey, current + t.amount);
    }

    return totals;
  }

  static analyzeTransactions(
    transactions: Transaction[],
    categories: Category[]
  ): AnalysisResult {
    const totalExpenses = this.calculateTotalDebits(transactions);
    const totalIncome = this.calculateTotalCredits(transactions);
    const netCashFlow = totalIncome - totalExpenses;

    const categorySpending: Record<string, number> = {};
    const categoryMap = new Map<string, string>(categories.map(c => [c.id, c.name]));

    const categoryTotals = this.calculateCategoryTotals(transactions);
    categoryTotals.forEach((amount, categoryId) => {
      const categoryName = categoryMap.get(categoryId) || 'Other';
      categorySpending[categoryName] = amount;
    });

    const topMerchants: Array<{ merchant: string; amount: number; category: string }> = [];
    const merchantSums = new Map<string, { amount: number; category: string }>();

    for (const t of transactions.filter(t => t.status === 'completed')) {
      if (!merchantSums.has(t.merchant)) {
        merchantSums.set(t.merchant, {
          amount: 0,
          category: categoryMap.get(t.categoryId || '') || 'Other'
        });
      }
      const current = merchantSums.get(t.merchant)!;
      merchantSums.set(t.merchant, {
        amount: current.amount + t.amount,
        category: current.category
      });
    }

    merchantSums.forEach((value, merchant) => {
      topMerchants.push({ merchant, amount: value.amount, category: value.category });
    });

    topMerchants.sort((a, b) => b.amount - a.amount);

    const dailyTrends: Array<{ date: string; amount: number; type: TransactionType }> = [];
    const dailyMap = new Map<string, { debit: number; credit: number }>();

    for (const t of transactions.filter(t => t.status === 'completed')) {
      const date = new Date(t.transactionDate).toISOString().split('T')[0];
      if (!dailyMap.has(date)) {
        dailyMap.set(date, { debit: 0, credit: 0 });
      }
      const current = dailyMap.get(date)!;
      if (t.transactionType === 'debit') {
        current.debit += t.amount;
      } else {
        current.credit += t.amount;
      }
    }

    dailyMap.forEach((values, date) => {
      if (values.debit > 0) {
        dailyTrends.push({ date, amount: values.debit, type: 'debit' });
      }
      if (values.credit > 0) {
        dailyTrends.push({ date, amount: values.credit, type: 'credit' });
      }
    });

    dailyTrends.sort((a, b) => a.date.localeCompare(b.date));

    const pendingTransactions = transactions.filter(t => t.status === 'pending');
    const failedTransactions = transactions.filter(t => t.status === 'failed');

    const uncategorizedCount = transactions.filter(
      t => !t.categoryId && t.status === 'completed'
    ).length;

    const monthlySpending: Record<string, number> = {};
    this.calculateMonthlyExpenses(transactions).forEach((amount, month) => {
      monthlySpending[month] = amount;
    });

    return {
      totalExpenses,
      totalIncome: totalIncome,
      netCashFlow,
      monthlySpending,
      categorySpending,
      topMerchants: topMerchants.slice(0, 10),
      dailyTrends,
      uncategorizedCount
    };
  }

  static getTransactionSummary(transactions: Transaction[]): {
    count: number;
    totalDebit: number;
    totalCredit: number;
    pendingCount: number;
    failedCount: number;
  } {
    const completedTransactions = transactions.filter(t => t.status === 'completed');
    const pendingCount = transactions.filter(t => t.status === 'pending').length;
    const failedCount = transactions.filter(t => t.status === 'failed').length;

    return {
      count: completedTransactions.length,
      totalDebit: this.calculateTotalDebits(completedTransactions),
      totalCredit: this.calculateTotalCredits(completedTransactions),
      pendingCount,
      failedCount
    };
  }
}

export const calculateAmount = (amount: number): string => {
  return FinancialCalculator.formatINR(amount);
};

export const formatCurrency = (amount: number, currency: string = 'INR'): string => {
  if (currency !== 'INR') {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency
    }).format(amount);
  }
  return FinancialCalculator.formatINR(amount);
};