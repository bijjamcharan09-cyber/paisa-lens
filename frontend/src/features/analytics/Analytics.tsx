import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { db } from '@/core/database/db';
import { FinancialCalculator } from '@/services/calculations';
import { Category, Transaction } from '@/types';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function Analytics() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [txns, cats] = await Promise.all([
          db.transactions.toArray(),
          db.categories.toArray(),
        ]);
        if (!active) return;
        setTransactions(txns);
        setCategories(cats);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Failed to load analytics data');
      } finally {
        if (active) setLoading(false);
      }
    };

    void loadData();
    return () => {
      active = false;
    };
  }, []);

  const analysis = useMemo(
    () => FinancialCalculator.analyzeTransactions(transactions, categories),
    [transactions, categories]
  );

  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const currentMonthSpending = analysis.monthlySpending[currentMonthKey] ?? 0;

  const expenseToIncomePercent =
    analysis.totalIncome > 0
      ? Math.round((analysis.totalExpenses / analysis.totalIncome) * 100)
      : 0;

  const categoryData = useMemo(
    () =>
      Object.entries(analysis.categorySpending)
        .map(([name, amount]) => ({ name, amount }))
        .sort((a, b) => b.amount - a.amount),
    [analysis.categorySpending]
  );

  if (loading) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-2xl font-bold mb-6">Analytics</h1>
        <div className="grid gap-6 md:grid-cols-2 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded animate-pulse" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="h-20 bg-muted rounded animate-pulse" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-6">Analytics</h1>

      {error && (
        <Card className="mb-6 border-destructive/40">
          <CardContent className="p-4 text-sm text-destructive">{error}</CardContent>
        </Card>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 mb-6">
        <Card>
          <CardHeader>
            <CardTitle>Monthly Spending</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {FinancialCalculator.formatINR(currentMonthSpending)}
            </p>
            <p className="text-sm text-muted-foreground mt-1">
              This month ({currentMonthKey}) • Total spent:{' '}
              {FinancialCalculator.formatINR(analysis.totalExpenses)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense to Income Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{expenseToIncomePercent}%</p>
            <p className="text-sm text-muted-foreground mt-1">
              {analysis.totalIncome > 0
                ? `of ${FinancialCalculator.formatINR(analysis.totalIncome)} income spent`
                : 'Add credit transactions to calculate ratio'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Spending</CardTitle>
        </CardHeader>
        <CardContent>
          {categoryData.length === 0 ? (
            <p className="text-muted-foreground">
              No data yet. Add transactions to see spending by category.
            </p>
          ) : (
            <div className="space-y-6">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: number) => FinancialCalculator.formatINR(value)}
                    />
                    <Bar dataKey="amount" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 border-t pt-4">
                {categoryData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-sm">
                    <span>{item.name}</span>
                    <span className="font-medium">
                      {FinancialCalculator.formatINR(item.amount)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default Analytics;
