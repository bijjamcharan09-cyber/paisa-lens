import { Transaction } from '@/types';

export interface CsvExportOptions {
  includeHeaders: boolean;
  dateFormat: 'iso' | 'local' | 'dd-mm-yyyy';
  encoding?: string;
}

export class CsvExporter {
  private static readonly CSV_HEADER = [
    'Transaction Date',
    'Merchant',
    'Description',
    'Amount',
    'Type',
    'Category ID',
    'Payment Method',
    'Status',
    'Reference ID',
    'Provider',
    'Created At'
  ];

  private static escapeCsvValue(value: string): string {
    if (value === null || value === undefined) {
      return '';
    }

    const str = String(value);

    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
      return '"' + str.replace(/"/g, '""') + '"';
    }

    return str;
  }

  private static formatDate(dateString: string, format: 'iso' | 'local' | 'dd-mm-yyyy' = 'local'): string {
    const date = new Date(dateString);

    switch (format) {
      case 'iso':
        return date.toISOString().split('T')[0] ?? '';
      case 'dd-mm-yyyy':
        return `${String(date.getDate()).padStart(2, '0')}-${String(date.getMonth() + 1).padStart(2, '0')}-${date.getFullYear()}`;
      case 'local':
      default:
        return date.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
    }
  }

  private static formatAmount(amount: number): string {
    const paise = Math.round(amount * 100);
    const rupees = Math.abs(Math.floor(paise / 100));
    const paiseValue = Math.abs(paise % 100);

    const formattedRupees = rupees.toLocaleString('en-IN');

    if (paiseValue === 0) {
      return formattedRupees;
    }

    return `${formattedRupees}.${paiseValue.toString().padStart(2, '0')}`;
  }

  static generateCsv(
    transactions: Transaction[],
    options: CsvExportOptions = { includeHeaders: true, dateFormat: 'local' }
  ): string {
    const rows: string[] = [];

    if (options.includeHeaders) {
      rows.push(this.CSV_HEADER.join(','));
    }

    for (const t of transactions) {
      const row = [
        this.escapeCsvValue(this.formatDate(t.transactionDate, options.dateFormat)),
        this.escapeCsvValue(t.merchant),
        this.escapeCsvValue(t.description || ''),
        this.escapeCsvValue(this.formatAmount(t.amount)),
        this.escapeCsvValue(t.transactionType),
        this.escapeCsvValue(t.categoryId || ''),
        this.escapeCsvValue(t.paymentMethod),
        this.escapeCsvValue(t.status),
        this.escapeCsvValue(t.referenceId || ''),
        this.escapeCsvValue(t.provider || ''),
        this.escapeCsvValue(this.formatDate(t.createdAt, 'iso'))
      ];
      rows.push(row.join(','));
    }

    return rows.join('\n');
  }

  static exportToCsv(
    transactions: Transaction[],
    filename: string = 'transactions.csv',
    options: CsvExportOptions = { includeHeaders: true, dateFormat: 'local' }
  ): void {
    const csvContent = this.generateCsv(transactions, options);

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  static getDefaultFilename(): string {
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    return `paisa-lens-transactions-${date}.csv`;
  }

  static export(transactions: Transaction[]): string {
    return this.generateCsv(transactions);
  }

  static getHeaderRow(): string {
    return this.CSV_HEADER.join(',');
  }
}

export const exportTransactionsToCsv = (
  transactions: Transaction[],
  filename?: string
): void => {
  const CsvExporterClass = CsvExporter as any;
  CsvExporterClass.exportToCsv(transactions, filename);
};