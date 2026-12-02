import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Label } from '@/components/ui/Label';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { Transaction, Category, PaymentMethod, TransactionStatus, TransactionType } from '@/types';
import { db } from '@/core/database/db';
import { validateTransaction } from '@/services/validators/transactionValidator';

interface TransactionFormProps {
  open: boolean;
  onClose: () => void;
  transaction?: Omit<Transaction, 'id'> | Transaction;
  onSave: (transaction: Transaction) => void;
}

const PAYMENT_METHODS: PaymentMethod[] = ['UPI', 'Bank', 'Cash', 'Other'];
const TRANSACTION_TYPES: TransactionType[] = ['debit', 'credit'];
const TRANSACTION_STATUSES: TransactionStatus[] = ['completed', 'pending', 'failed'];

export function TransactionForm({ open, onClose, transaction, onSave }: TransactionFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [formData, setFormData] = useState<Partial<Omit<Transaction, 'id'>>>({
    amount: 0,
    merchant: '',
    transactionType: 'debit',
    paymentMethod: 'UPI',
    status: 'completed',
    currency: 'INR',
    transactionDate: new Date().toISOString().split('T')[0],
    isUserVerified: true,
  });

  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);

  useEffect(() => {
    const loadCategories = async () => {
      setLoading(true);
      const cats = await db.categories.orderBy('name').toArray();
      setCategories(cats);
      setLoading(false);
    };

    if (open) {
      loadCategories();
      if (transaction) {
        const isEdit = 'id' in transaction;
        setFormData({
          amount: isEdit ? transaction.amount : 0,
          merchant: transaction.merchant,
          description: transaction.description,
          transactionType: transaction.transactionType,
          paymentMethod: transaction.paymentMethod,
          status: transaction.status,
          currency: transaction.currency,
          transactionDate: new Date(transaction.transactionDate).toISOString().split('T')[0],
          referenceId: transaction.referenceId,
          provider: transaction.provider,
          isUserVerified: true,
        });
      } else {
        setFormData({
          amount: 0,
          merchant: '',
          transactionType: 'debit',
          paymentMethod: 'UPI',
          status: 'completed',
          currency: 'INR',
          transactionDate: new Date().toISOString().split('T')[0],
          isUserVerified: true,
        });
      }
      setErrors([]);
      setWarnings([]);
    }
  }, [open, transaction]);

  const handleInputChange = (field: keyof typeof formData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const validation = validateTransaction(formData);
    setErrors(validation.errors);
    setWarnings(validation.warnings);

    if (!validation.isValid) {
      return;
    }

    try {
      if (transaction && 'id' in transaction) {
        const updated = { ...formData, id: transaction.id };
        onSave(updated as Transaction);
      } else {
        onSave(formData as Omit<Transaction, 'id'>);
      }
      onClose();
    } catch (error) {
      console.error('Error saving transaction:', error);
    }
  };

  const handleDelete = async () => {
    if (transaction && 'id' in transaction) {
      await db.transactions.delete(transaction.id);
      onSave({} as Transaction);
      onClose();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>{transaction && 'id' in transaction ? 'Edit Transaction' : 'Add Transaction'}</CardTitle>
          <CardDescription>
            {transaction && 'id' in transaction
              ? 'Update transaction details'
              : 'Enter transaction information'
            }
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {errors.length > 0 && (
            <div className="bg-destructive/10 border border-destructive/20 rounded-md p-3">
              <p className="text-sm text-destructive font-medium">Please fix the following errors:</p>
              <ul className="list-disc list-inside text-sm text-destructive/80 mt-1">
                {errors.map((error, i) => (
                  <li key={i}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {warnings.length > 0 && (
            <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-md p-3">
              <p className="text-sm text-yellow-600 font-medium">Warnings:</p>
              <ul className="list-disc list-inside text-sm text-yellow-600/80 mt-1">
                {warnings.map((warning, i) => (
                  <li key={i}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Amount (₹)</Label>
              <input
                type="number"
                id="amount"
                value={formData.amount || ''}
                onChange={(e) => handleInputChange('amount', parseFloat(e.target.value) || 0)}
                className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary"
                placeholder="0.00"
                step="0.01"
              />
            </div>

            <div>
              <Label htmlFor="transactionType">Type</Label>
              <select
                id="transactionType"
                value={formData.transactionType || 'debit'}
                onChange={(e) => handleInputChange('transactionType', e.target.value as TransactionType)}
                className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary bg-background"
              >
                <option value="debit">Debit (Expense)</option>
                <option value="credit">Credit (Income)</option>
              </select>
            </div>

            <div>
              <Label htmlFor="merchant">Merchant</Label>
              <input
                type="text"
                id="merchant"
                value={formData.merchant || ''}
                onChange={(e) => handleInputChange('merchant', e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary"
                placeholder="e.g., Amazon, Zomato"
              />
            </div>

            <div>
              <Label htmlFor="paymentMethod">Payment Method</Label>
              <select
                id="paymentMethod"
                value={formData.paymentMethod || 'UPI'}
                onChange={(e) => handleInputChange('paymentMethod', e.target.value as PaymentMethod)}
                className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary bg-background"
              >
                {PAYMENT_METHODS.map(method => (
                  <option key={method} value={method}>{method}</option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="status">Status</Label>
              <select
                id="status"
                value={formData.status || 'completed'}
                onChange={(e) => handleInputChange('status', e.target.value as TransactionStatus)}
                className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary bg-background"
              >
                {TRANSACTION_STATUSES.map(status => (
                  <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="transactionDate">Date</Label>
              <input
                type="date"
                id="transactionDate"
                value={formData.transactionDate || ''}
                onChange={(e) => handleInputChange('transactionDate', e.target.value)}
                className="mt-1 w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Additional details"
                rows={2}
              />
            </div>
          </div>

          <div className="border-t pt-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Verified by User</p>
                <p className="text-xs text-muted-foreground">
                  Mark as confirmed by user input
                </p>
              </div>
              <Switch
                checked={formData.isUserVerified !== false}
                onCheckedChange={(checked) => handleInputChange('isUserVerified', checked)}
              />
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-4">
            {transaction && 'id' in transaction && (
              <Button variant="destructive" onClick={handleDelete}>
                Delete Transaction
              </Button>
            )}
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              {transaction && 'id' in transaction ? 'Save Changes' : 'Add Transaction'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}