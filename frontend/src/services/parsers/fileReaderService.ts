import { SmsFileContent } from '@/types/sms';

export class FileReaderService {
  static async readTxtFile(file: File): Promise<SmsFileContent> {
    const text = await file.text();
    const messages = text.split(/\n\n+|\r\n\r\n+|•/).filter((line) => line.trim().length > 0);

    return {
      messages: messages.map((m) => m.trim()),
      format: 'txt',
    };
  }

  static async readCsvFile(file: File): Promise<SmsFileContent> {
    const text = await file.text();
    const lines = text.split(/\r?\n/).filter((line) => line.trim().length > 0);

    const messages: string[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line) continue;
      if (i === 0) {
        const firstCol = line.split(',')[0]?.toLowerCase();
        if (firstCol?.includes('message') || firstCol?.includes('sms') || firstCol?.includes('text')) {
          continue;
        }
      }

      const parts = line.split(',');

      let smsText = '';
      for (let j = 0; j < parts.length; j++) {
        const part = (parts[j] ?? '').trim();
        const cleanPart = part.replace(/^["']|["']$/g, '');

        if (j === 0) {
          if (/^\d{10,}$/.test(cleanPart.replace(/\D/g, ''))) {
            continue;
          }
        }

        if (smsText.length > 0) smsText += ' ';
        smsText += cleanPart;
      }

      if (smsText.length > 10) {
        messages.push(smsText);
      }
    }

    return {
      messages,
      format: 'csv',
    };
  }

  static async readXmlFile(file: File): Promise<SmsFileContent> {
    const text = await file.text();

    const messages: string[] = [];

    const smsPattern1 = /<sms[^>]*>([^<]*)<\/sms>/gi;
    let match;
    while ((match = smsPattern1.exec(text)) !== null) {
      if (match[1]) messages.push(match[1]);
    }

    const smsPattern2 = /<message[^>]*>([^<]*)<\/message>/gi;
    while ((match = smsPattern2.exec(text)) !== null) {
      if (match[1]) messages.push(match[1]);
    }

    const bodyPattern = /<body[^>]*>([^<]*)<\/body>/gi;
    while ((match = bodyPattern.exec(text)) !== null) {
      if (match[1]) messages.push(match[1]);
    }

    const contentPattern = /<content[^>]*>([^<]*)<\/content>/gi;
    while ((match = contentPattern.exec(text)) !== null) {
      if (match[1]) messages.push(match[1]);
    }

    if (messages.length === 0) {
      const genericMatch = />([^<]{20,})</g;
      let genericMatchResult;
      while ((genericMatchResult = genericMatch.exec(text)) !== null) {
        const content = genericMatchResult[1];
        if (content && content.length > 20 && !content.startsWith('<?xml') && !content.startsWith('<')) {
          messages.push(content);
        }
      }
    }

    return {
      messages: messages.filter((m) => m.trim().length > 0),
      format: 'xml',
    };
  }

  static async readFile(file: File): Promise<SmsFileContent> {
    const extension = file.name.split('.').pop()?.toLowerCase();

    switch (extension) {
      case 'txt':
        return this.readTxtFile(file);
      case 'csv':
        return this.readCsvFile(file);
      case 'xml':
        return this.readXmlFile(file);
      default:
      throw new Error(`Unsupported file format: ${extension}. Supported formats: txt, csv, xml`);
    }
  }
}

export interface SmsValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}