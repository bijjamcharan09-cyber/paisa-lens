import { DATE_PATTERNS } from './smsPatterns';

export function extractDate(text: string): { date: string; time: string | null } | null {
  text = text.replace(/\s+/g, ' ').trim();

  const months: Record<string, number> = {
    jan: 1,
    feb: 2,
    mar: 3,
    apr: 4,
    may: 5,
    jun: 6,
    jul: 7,
    aug: 8,
    sep: 9,
    oct: 10,
    nov: 11,
    dec: 12,
  };

  for (const pattern of DATE_PATTERNS) {
    const match = text.match(pattern);

    if (match) {
      let dateStr = '';

      if (pattern.source.includes('jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec')) {
        const day = parseInt(match[1] || '1', 10);
        const monthStr = match[2]?.toLowerCase() || 'jan';
        const year = parseInt(match[3] || '2024', 10);
        const month = months[monthStr] || 1;

        const time = match[4] || null;

        const isoDate = new Date(year, month - 1, day);
        dateStr = isoDate.toISOString().split('T')[0] ?? '';

        return { date: dateStr, time };
      } else if (pattern.source.includes('20\\d{2}')) {
        const day = parseInt(match[1] ?? '1', 10);
        const month = parseInt(match[2] ?? '1', 10);
        let year = parseInt(match[3] ?? '2024', 10);

        if (year < 100) {
          year += 2000;
        }

        const isoDate = new Date(year, month - 1, day);
        dateStr = isoDate.toISOString().split('T')[0] ?? '';

        return { date: dateStr, time: null };
      } else {
        const day = parseInt(match[1] ?? '1', 10);
        const month = parseInt(match[2] ?? '1', 10);
        let year = parseInt(match[3] ?? '2024', 10);

        if (year < 100) {
          year += 2000;
        }

        const isoDate = new Date(year, month - 1, day);
        dateStr = isoDate.toISOString().split('T')[0] ?? '';

        return { date: dateStr, time: null };
      }
    }
  }

  const todayPatterns = [
    /\btoday\b/i,
    /\btodays?\b/i,
  ];

  for (const pattern of todayPatterns) {
    if (pattern.test(text)) {
      return { date: new Date().toISOString().split('T')[0] ?? '', time: null };
    }
  }

  return null;
}

export function parseDateString(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toISOString().split('T')[0] ?? '';
}