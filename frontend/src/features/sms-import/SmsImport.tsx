import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { SmsImportService } from '@/services/importers/smsImportService';
import { SmsParseResult, ImportSummary } from '@/types/sms';
import { toast } from 'react-hot-toast';
import { Upload, FileText, Clipboard, AlertCircle } from 'lucide-react';
import { FinancialCalculator } from '@/services/calculations';

type ImportMethod = 'paste' | 'upload' | 'sample';

export function SmsImport() {
  const [method, setMethod] = useState<ImportMethod>('paste');
  const [smsText, setSmsText] = useState('');
  const [parsedResults, setParsedResults] = useState<SmsParseResult[]>([]);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const handlePasteSms = async () => {
    if (!smsText.trim()) {
      toast.error('Please paste SMS text first');
      return;
    }

    try {
      const result = await SmsImportService.importFromText(smsText);
      setParsedResults([result]);
      setShowPreview(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to parse SMS');
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsImporting(true);
    try {
      const summary = await SmsImportService.importFromFile(file);
      setImportSummary(summary);
      toast.success(`Processed ${summary.totalMessages} messages`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to import file');
    } finally {
      setIsImporting(false);
    }
  };

  const handleSampleData = () => {
    const sampleMessages = SmsImportService.getSampleSmsMessages();
    const results = sampleMessages.map((msg, index) => ({
      success: true,
      transaction: null,
      confidence: 0.85,
      warnings: [],
      rawText: msg,
    }));

    for (let i = 0; i < sampleMessages.length; i++) {
      try {
        const result = SmsImportService.importFromText(sampleMessages[i]);
        results[i] = result;
      } catch {
        results[i] = {
          success: false,
          error: 'Parse failed',
          confidence: 0,
          warnings: [],
          rawText: sampleMessages[i],
        };
      }
    }

    setParsedResults(results);
    setShowPreview(true);
  };

  const handleImport = async () => {
    if (parsedResults.length === 0) return;

    setIsImporting(true);
    try {
      const summary = await SmsImportService.importMessages(
        parsedResults.filter((r) => r.success && r.transaction).map((r) => r.rawText)
      );
      setImportSummary(summary);
      setParsedResults([]);
      toast.success(`Imported ${summary.successfullyImported} transactions`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Import failed');
    } finally {
      setIsImporting(false);
    }
  };

  const handleCancel = () => {
    setParsedResults([]);
    setImportSummary(null);
    setShowPreview(false);
    setSmsText('');
    setSelectedIds(new Set());
  };

  const formatCurrencyDisplay = (amount: number) => {
    return FinancialCalculator.formatINR(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600';
      case 'pending':
        return 'text-yellow-600';
      case 'failed':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  if (showPreview && !importSummary && parsedResults.length > 0) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-2xl font-bold mb-6">SMS Import Preview</h1>

        <div className="mb-4 flex gap-2">
          <Button
            onClick={() => setShowPreview(false)}
            variant="outline"
            size="sm"
          >
            Back
          </Button>
        </div>

        <Card className="mb-6">
          <CardContent className="pt-4">
            {parsedResults.filter((r) => r.success && r.transaction).length > 0 ? (
              <div className="space-y-3">
                {parsedResults.map((result, index) => {
                  if (!result.success || !result.transaction) return null;

                  const txn = result.transaction;
                  return (
                    <Card key={index} className="border">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(result.rawText)}
                            onChange={(e) => {
                              const newSet = new Set(selectedIds);
                              if (e.target.checked) {
                                newSet.add(result.rawText);
                              } else {
                                newSet.delete(result.rawText);
                              }
                              setSelectedIds(newSet);
                            }}
                          />
                          <div className="flex-1">
                            {result.warnings.length > 0 && (
                              <div className="bg-yellow-50 border border-yellow-200 rounded p-2 mb-2">
                                <p className="text-xs text-yellow-800">Warnings: {result.warnings.join(', ')}</p>
                              </div>
                            )}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                              <div>
                                <p className="text-muted-foreground">Merchant</p>
                                <p className="font-medium">{txn.merchant || 'Unknown'}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Amount</p>
                                <p className="font-medium">{formatCurrencyDisplay(txn.amount)}</p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Type</p>
                                <p className={`font-medium ${txn.type === 'credit' ? 'text-green-600' : 'text-orange-600'}`}>
                                  {txn.type.charAt(0).toUpperCase() + txn.type.slice(1)}
                                </p>
                              </div>
                              <div>
                                <p className="text-muted-foreground">Date</p>
                                <p className="font-medium">{new Date(txn.transactionDate).toLocaleDateString('en-IN')}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No valid transactions found in the SMS messages.</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button variant="outline" onClick={handleCancel}>
            Cancel
          </Button>
          <Button
            onClick={handleImport}
            disabled={isImporting || parsedResults.filter((r) => r.success && r.transaction).length === 0}
          >
            {isImporting ? 'Importing...' : `Import (${parsedResults.filter((r) => r.success && r.transaction).length})`}
          </Button>
        </div>
      </div>
    );
  }

  if (importSummary) {
    return (
      <div className="p-4 md:p-6 lg:p-8">
        <h1 className="text-2xl font-bold mb-6">Import Summary</h1>

        <Card className="mb-6">
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="text-center p-4 bg-muted rounded">
                <p className="text-2xl font-bold">{importSummary.totalMessages}</p>
                <p className="text-sm text-muted-foreground">Total Messages</p>
              </div>
              <div className="text-center p-4 bg-muted rounded">
                <p className="text-2xl font-bold text-green-600">{importSummary.successfullyImported}</p>
                <p className="text-sm text-muted-foreground">Imported</p>
              </div>
              <div className="text-center p-4 bg-muted rounded">
                <p className="text-2xl font-bold text-yellow-600">{importSummary.confirmedDuplicatesSkipped}</p>
                <p className="text-sm text-muted-foreground">Duplicates Skipped</p>
              </div>
              <div className="text-center p-4 bg-muted rounded">
                <p className="text-2xl font-bold text-red-600">{importSummary.failedImports}</p>
                <p className="text-sm text-muted-foreground">Failed</p>
              </div>
            </div>

            {importSummary.warnings.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4">
                <p className="text-sm text-yellow-800 font-medium">Warnings:</p>
                <ul className="text-sm text-yellow-800 list-disc list-inside mt-1">
                  {importSummary.warnings.map((w, i) => (
                    <li key={i}>{w}</li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button onClick={() => {
            setImportSummary(null);
            setSmsText('');
          }}>
            Import More
          </Button>
          <Button onClick={() => window.location.href = '/transactions'}>
            View Transactions
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 lg:p-8">
      <h1 className="text-2xl font-bold mb-6">SMS Import</h1>

      <p className="text-muted-foreground mb-6">
        Import transactions from UPI and banking SMS messages. All processing happens locally in your browser.
      </p>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Import Method</CardTitle>
          <CardDescription>Select how you want to import transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant={method === 'paste' ? 'default' : 'outline'}
              className="h-20 flex-col gap-2"
              onClick={() => setMethod('paste')}
            >
              <Clipboard className="h-6 w-6" />
              <span>Paste SMS</span>
            </Button>

            <Button
              variant={method === 'upload' ? 'default' : 'outline'}
              className="h-20 flex-col gap-2"
              onClick={() => setMethod('upload')}
            >
              <Upload className="h-6 w-6" />
              <span>Upload File</span>
            </Button>

            <Button
              variant={method === 'sample' ? 'default' : 'outline'}
              className="h-20 flex-col gap-2"
              onClick={() => setMethod('sample')}
            >
              <FileText className="h-6 w-6" />
              <span>Sample Data</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {method === 'paste' && (
        <Card>
          <CardHeader>
            <CardTitle>Paste SMS Text</CardTitle>
            <CardDescription>Enter SMS messages separated by double newlines or blank lines</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Your A/c XX1234 is debited by Rs.450.00 on 02-Dec-2026 towards SWIGGY. Ref No 123456789012."
              value={smsText}
              onChange={(e) => setSmsText(e.target.value)}
              rows={6}
            />
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setSmsText('')}>
                Clear
              </Button>
              <Button onClick={handlePasteSms}>
                Parse SMS
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {method === 'upload' && (
        <Card>
          <CardHeader>
            <CardTitle>Upload SMS File</CardTitle>
            <CardDescription>Supported formats: TXT, CSV, XML</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border-2 border-dashed border-muted rounded-lg p-6 text-center mb-4">
              <Upload className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="font-medium mb-1">Upload SMS backup file</p>
              <p className="text-sm text-muted-foreground mb-4">
                Supports TXT, CSV, and XML exports from SMS Backup & Restore or similar tools
              </p>
              <input
                type="file"
                accept=".txt,.csv,.xml"
                onChange={handleFileUpload}
                className="hidden"
                id="sms-file-upload"
              />
              <label
                htmlFor="sms-file-upload"
                className="cursor-pointer inline-block"
              >
                <Button asChild>
                  <span>Choose File</span>
                </Button>
              </label>
            </div>

            <div className="text-xs text-muted-foreground">
              <p>Note: For security and privacy, files are processed entirely in your browser and never uploaded.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {method === 'sample' && (
        <Card>
          <CardHeader>
            <CardTitle>Sample SMS Data</CardTitle>
            <CardDescription>Load sample UPI and banking SMS messages for testing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4">
              <p className="text-sm text-muted-foreground mb-2">
                Sample data includes various transaction types: debit, credit, completed, pending, and failed transactions.
              </p>
            </div>
            <Button onClick={handleSampleData} className="w-full">
              Load Sample Data
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}