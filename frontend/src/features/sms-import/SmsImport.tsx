import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { parseSms } from '@/services/parsers/sms';

interface SmsPreview {
  rawText: string;
  amount?: number;
  merchant?: string;
  type?: string;
}

export function SmsImport() {
  const [smsText, setSmsText] = useState('');
  const [preview, setPreview] = useState<SmsPreview | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handlePasteSms = () => {
    // In a real app, this would open the paste dialog or file picker
    if (smsText.trim()) {
      const result = parseSms(smsText);
      if (result.transaction) {
        setPreview({
          rawText: smsText,
          amount: result.transaction.amount,
          merchant: result.transaction.merchant,
          type: result.transaction.type,
        });
        setShowPreview(true);
      } else {
        alert('Could not parse SMS. Make sure it contains a transaction.');
      }
    }
  };

  const handleSave = () => {
    // Save transaction logic would go here
    alert('Transaction saved successfully!');
    setSmsText('');
    setPreview(null);
    setShowPreview(false);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-6">Import SMS</h1>

      <Card>
        <CardHeader>
          <CardTitle>Import Method</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full">
            Load Demo SMS
          </Button>

          <div>
            <label className="block text-sm font-medium mb-2">
              Paste SMS text
            </label>
            <Textarea
              placeholder="Paste your UPI or bank SMS here..."
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              rows={4}
              className="w-full"
            />
            <Button onClick={handlePasteSms} className="mt-2">
              Parse SMS
            </Button>
          </div>
        </CardContent>
      </Card>

      {showPreview && preview && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>Preview Transaction</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <dt className="text-sm text-muted-foreground">Amount</dt>
                <dd className="font-medium">₹{preview.amount?.toFixed(2)}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Type</dt>
                <dd className="font-medium">{preview.type}</dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Merchant</dt>
                <dd className="font-medium">{preview.merchant}</dd>
              </div>
            </div>
            <Button onClick={handleSave} className="w-full">
              Save Transaction
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}