import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import { Transaction, Category, PaymentMethod, TransactionStatus, TransactionType, SortOption } from '@/types';
import { calculateAmount } from '@/services/calculations';
import { db } from '@/core/database/db';
import { Plus, Search, Filter, ArrowUpDown, AlertCircle } from 'lucide-react';
import { toast } from 'react-hot-toast';

interface TransactionFilters {
  searchQuery?: string;
  transactionType?: TransactionType;
  categoryId?: string;
  paymentMethod?: PaymentMethod;
  status?: TransactionStatus;
  dateFrom?: Date;
  dateTo?: Date;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest First' },
  { value: 'oldest', label: 'Oldest First' },
  { value: 'highest', label: 'Highest Amount' },
  { value: 'lowest', label: 'Lowest Amount' },
];

export function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TransactionFilters>({});
  const [sort, setSort] = useState<SortOption>('newest');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [txns, cats] = await Promise.all([
        db.transactions.toArray(),
        db.categories.toArray()
      ]);
      setTransactions(txns);
      setCategories(cats);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const filteredTransactions = React.useMemo(() => {
    let filtered = transactions;

    if (searchQuery) {
      const lowerQuery = searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        t.merchant.toLowerCase().includes(lowerQuery) ||
        (t.description && t.description.toLowerCase().includes(lowerQuery))
      );
    }

    if (filters.transactionType) {
      filtered = filtered.filter(t => t.transactionType === filters.transactionType);
    }

    if (filters.categoryId) {
      filtered = filtered.filter(t => t.categoryId === filters.categoryId);
    }

    if (filters.paymentMethod) {
      filtered = filtered.filter(t => t.paymentMethod === filters.paymentMethod);
    }

    if (filters.status) {
      filtered = filtered.filter(t => t.status === filters.status);
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(t => new Date(t.transactionDate) >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      filtered = filtered.filter(t => new Date(t.transactionDate) <= filters.dateTo!);
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sort) {
        case 'newest':
          return new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime();
        case 'oldest':
          return new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime();
        case 'highest':
          return b.amount - a.amount;
        case 'lowest':
          return a.amount - b.amount;
        default:
          return 0;
      }
    });

    return sorted;
  }, [transactions, filters, sort, searchQuery]);

  const handleAddTransaction = async (transaction: Omit<Transaction, 'id'>) => {
    try {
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
      setTransactions(prev => [newTransaction, ...prev]);
      toast.success('Transaction added successfully');
    } catch (error) {
      console.error('Error adding transaction:', error);
      toast.error('Failed to add transaction');
    }
  };

  const handleUpdateTransaction = async (transaction: Transaction) => {
    try {
      const existing = await db.transactions.get(transaction.id);
      if (!existing) return;

      const updated: Transaction = {
        ...existing,
        ...transaction,
        updatedAt: new Date().toISOString(),
      };
      await db.transactions.put(updated as Transaction);
      setTransactions(prev => prev.map(t => t.id === transaction.id ? updated : t));
      toast.success('Transaction updated successfully');
    } catch (error) {
      console.error('Error updating transaction:', error);
      toast.error('Failed to update transaction');
    }
  };

  const handleDeleteTransaction = async (id: string) => {
    try {
      await db.transactions.delete(id);
      setTransactions(prev => prev.filter(t => t.id !== id));
      toast.success('Transaction deleted');
    } catch (error) {
      console.error('Error deleting transaction:', error);
      toast.error('Failed to delete transaction');
    }
  };

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'Other';
  };

  const totalDebits = transactions.filter(t =>
    t.transactionType === 'debit' && t.status === 'completed'
  ).reduce((sum, t) => sum + t.amount, 0);

  const totalCredits = transactions.filter(t =>
    t.transactionType === 'credit' && t.status === 'completed'
  ).reduce((sum, t) => sum + t.amount, 0);

  const completedCount = transactions.filter(t => t.status === 'completed').length;
  const pendingCount = transactions.filter(t => t.status === 'pending').length;
  const failedCount = transactions.filter(t => t.status === 'failed').length;

  const activeFiltersCount = Object.keys(filters).filter(k => filters[k as keyof TransactionFilters] !== undefined).length;
  const isFiltering = activeFiltersCount > 0 || searchQuery !== '';

  if (loading) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">Transactions</h1>
        </div>
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              <p className="mt-4 text-muted-foreground">Loading transactions...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <TransactionForm
        open={showAddForm}
        onClose={() => setShowAddForm(false)}
        onSave={(transaction) => {
          if ('id' in transaction && transaction.id) {
            handleUpdateTransaction(transaction);
          } else {
            handleAddTransaction(transaction as Omit<Transaction, 'id'>);
          }
        }}
        transaction={editingTransaction || undefined}
      />

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-muted-foreground mt-1">
            {completedCount} completed, {pendingCount} pending, {failedCount} failed
          </p>
        </div>
        <Button onClick={() => setShowAddForm(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add Transaction
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="md:col-span-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by merchant or description..."
              className="w-full pl-10 pr-4 py-2 border rounded-md focus:ring-2 focus:ring-primary"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              >
                ×
              </button>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSort(prev => {
              const current = SORT_OPTIONS.indexOf(SORT_OPTIONS.find(s => s.value === prev)!);
              const next = SORT_OPTIONS[(current + 1) % SORT_OPTIONS.length];
              return next.value;
            })}
          >
            <ArrowUpDown className="h-4 w-4 mr-2" />
            {SORT_OPTIONS.find(s => s.value === sort)?.label}
          </Button>
        </div>
      </div>

      {isFiltering && (
        <Card className="mb-4 border-yellow-200">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-yellow-600" />
              <span className="text-sm text-yellow-800">Showing {filteredTransactions.length} of {transactions.length} transactions</span>
              <Button variant="link" size="sm" onClick={() => {
                setFilters({});
                setSearchQuery('');
              }}>
                Clear all filters
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {filteredTransactions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="font-medium mb-2">No transactions found</h3>
            <p className="text-muted-foreground mb-4">
              {isFiltering
                ? 'Try adjusting your search or filter criteria'
                : 'Add your first transaction to get started'
              }
            </p>
            {!isFiltering && (
              <Button onClick={() => setShowAddForm(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Transaction
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredTransactions.map((transaction) => {
            const isDebit = transaction.transactionType === 'debit';
            const isBalanced = isDebit ? totalDebits : 0;

            return (
              <Card key={transaction.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <div className="flex-1">
                          <h3 className="font-medium text-lg">{transaction.merchant}</h3>
                          <div className="text-sm text-muted-foreground space-y-1">
                            {transaction.description && (
                              <p>{transaction.description}</p>
                            )}
                            <div className="flex items-center gap-2 text-xs">
                              <span>{new Date(transaction.transactionDate).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}</span>
                              <span>•</span>
                              <span className={isDebit ? 'text-expense' : 'text-income'}>
                                {isDebit ? 'Expense' : 'Income'}
                              </span>
                              <span>•</span>
                              <span>{transaction.status}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className={`text-lg font-semibold ${isDebit ? 'text-expense' : 'text-income'}`}>
                          {calculateAmount(transaction.amount)}
                        </p>
                        <div className="text-xs text-muted-foreground">
                          {getCategoryName(transaction.categoryId || '')}
                        </div>
                      </div>

                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingTransaction(transaction);
                          setShowAddForm(true);
                        }}
                      >
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}