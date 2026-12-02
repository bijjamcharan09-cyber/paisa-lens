import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Link } from 'react-router-dom';
import { db } from '@/core/database/db';
import { Transaction, Category } from '@/types';
import { FinancialCalculator } from '@/services/calculations';
import { formatCurrency } from '@/services/calculations';
import { ArrowDown, ArrowUp, Calendar, TrendingUp } from 'lucide-react';

interface SummaryData {
  totalDebit: number;
  totalCredit: number;
  netCashFlow: number;
  transactionCount: number;
  pendingCount: number;
  failedCount: number;
}

export function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        console.error('Error loading dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const completedTransactions = transactions.filter(t => t.status === 'completed');
  const totalDebit = FinancialCalculator.calculateTotalDebits(completedTransactions);
  const totalCredit = FinancialCalculator.calculateTotalCredits(completedTransactions);
  const netCashFlow = totalCredit - totalDebit;

  const summary: SummaryData = {
    totalDebit,
    totalCredit,
    netCashFlow,
    transactionCount: completedTransactions.length,
    pendingCount: transactions.filter(t => t.status === 'pending').length,
    failedCount: transactions.filter(t => t.status === 'failed').length,
  };

  const recentTransactions = completedTransactions
    .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
    .slice(0, 5);

  const categorySpending = FinancialCalculator.calculateCategoryTotals(completedTransactions);

  const topCategories = categories
    .map(c => ({
      name: c.name,
      amount: categorySpending.get(c.id) || 0,
      color: c.color
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  if (loading) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-2xl font-bold mb-6">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-20 bg-muted rounded animate-pulse" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-6">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-semibold text-expense">{formatCurrency(totalDebit)}</p>
              </div>
              <ArrowDown className="h-8 w-8 text-expense" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Income</p>
                <p className="text-2xl font-semibold text-income">{formatCurrency(totalCredit)}</p>
              </div>
              <ArrowUp className="h-8 w-8 text-income" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Net Cash Flow</p>
                <p className="text-2xl font-semibold">
                  {netCashFlow >= 0 ? (
                    <span className="text-income">{formatCurrency(netCashFlow)}</span>
                  ) : (
                    <span className="text-expense">{formatCurrency(Math.abs(netCashFlow))}</span>
                  )}
                </p>
              </div>
              <TrendingUp className="h-8 w-8" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Transactions</p>
                <p className="text-2xl font-semibold">{summary.transactionCount}</p>
              </div>
              <Calendar className="h-8 w-8 text-muted-foreground" />
            </div>
            <div className="mt-4 grid grid-cols-3 gap-4 text-center">
              <div>
                <p className="text-xs text-muted-foreground">Completed</p>
                <p className="font-medium">{summary.transactionCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="font-medium">{summary.pendingCount}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Failed</p>
                <p className="font-medium">{summary.failedCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <CardDescription>
              <Link to="/transactions" className="text-primary hover:underline">
                View all transactions
              </Link>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <p className="text-muted-foreground py-4">No transactions yet</p>
            ) : (
              <div className="space-y-3">
                {recentTransactions.map(t => (
                  <div key={t.id} className="flex items-center justify-between py-2 border-b">
                    <div>
                      <p className="font-medium">{t.merchant}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(t.transactionDate).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                    <span className={`font-medium ${t.transactionType === 'debit' ? 'text-expense' : 'text-income'}`}>
                      {t.transactionType === 'debit' ? '-' : '+'}{formatCurrency(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Top Categories</CardTitle>
            <CardDescription>Spending by category (completed transactions)</CardDescription>
          </CardHeader>
          <CardContent>
            {topCategories.filter(c => c.amount > 0).length === 0 ? (
              <p className="text-muted-foreground py-4">No category data yet</p>
            ) : (
              <div className="space-y-3">
                {topCategories.filter(c => c.amount > 0).map(cat => (
                  <div key={cat.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-sm">{cat.name}</span>
                    </div>
                    <span className="font-medium">{formatCurrency(cat.amount)}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default Dashboard;