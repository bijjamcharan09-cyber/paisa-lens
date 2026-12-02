export const CURRENCY_SYMBOLS = ['₹', 'Rs.', 'Rs', 'INR', 'Rupees'];

export const AMOUNT_PATTERNS = [
  /\b(?:Rs\.?|INR|Rupees|₹)\s?(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)\b/i,
  /\b(\d{1,3}(?:,\d{3})*(?:\.\d{2})?|\d+(?:\.\d{2})?)\s*(?:Rs\.?|INR|Rupees|₹)\b/i,
];

export const TRANSACTION_TYPE_PATTERNS = {
  debit: [
    /\b(debited by|debit|paid to|payment to|sent to|paid from)\b/i,
    /\b(outgoing|withdrawn|spent)\b/i,
    /₹\s*(\d+(?:[.,]\d{2})?)\s*(?:was\s+)?debited/i,
  ],
  credit: [
    /\b(credited with|credit|received from|received from|payment received|successfully)\b/i,
    /\b(incoming|deposited|received)\b/i,
    /\binr\s*(\d+(?:[.,]\d{2})?)\s*credited/i,
  ],
};

export const STATUS_PATTERNS = {
  completed: [
    /\b(payment successful|transaction successful|completed|success)\b/i,
    /\b(ref\s+no\.?\s*\d+)/i,
  ],
  pending: [
    /\b(pending|in progress|processing|awaiting)\b/i,
  ],
  failed: [
    /\b(failed|failure|error|cancelled|cancelled|not completed)\b/i,
    /\b(payment failed|transaction failed)\b/i,
  ],
};

export const REFERENCE_ID_PATTERNS = [
  /\bref\.?\s*no\.?\s*(\d{10,})\b/i,
  /\bref\s+id\b[:\s]*(\d{6,})?/i,
  /\btxn\s*id\b[:\s]*(\d{6,})?/i,
  /\bid\b[:\s]*(\d{6,})?/i,
  /\butr\s+no\b[:\s]*(\d{12,})/i,
  /\bupi\s+(?:id|transfer)\s+no\b[:\s]*(\d{12,})/i,
  /\border\s+id\b[:\s]*([a-zA-Z0-9]{8,})/i,
];

export const DATE_PATTERNS = [
  /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/,
  /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2})\b/,
  /\b(\d{2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(\d{4})(?:\s+(\d{1,2}:\d{2}(?::\d{2})?))?/i,
  /\b(0[1-9]|[12][0-9]|3[01])[\/\-](0[1-9]|1[012])[\/\-](20\d{2})\b/,
  /\b(\d{1,2})\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s+(20\d{2})/i,
];

export const MERCHANT_PATTERNS = [
  /\bto\s+([a-zA-Z0-9\s]+?)(?:,\s*ref|for\s+|on\s+|\.$)/i,
  /\bfor\s+([a-zA-Z0-9\s]+?)(?:\s+on\s+|\.$)/i,
  /\bpaid\s+to\s+([a-zA-Z0-9\s.]+?)(?:\s+via|\s+ref|\s+on|\s+\.)/i,
  /\bmerchant\s+([a-zA-Z0-9\s]+?)(?:\s+ref|\s+\.)/i,
  /\bvia\s+([a-zA-Z0-9\s]+?)(?:\s+ref|\s+\.)/i,
];

export const PROVIDER_PATTERNS: Record<string, RegExp[]> = {
  phonepe: [
    /phonepe/i,
    /paytm/i,
    /gpay|google\s+pay/i,
    /bajaj\s+pay/i,
    /lazy\s+nutki/i,
  ],
  generic_upi: [
    /upi/i,
    /netbanking/i,
    /icici\s+bank/i,
    /hdfc\s+bank/i,
    /sbi\s+bank/i,
    /axis\s+bank/i,
    /kotak\s+maharatna/i,
    /yes\s+bank/i,
    /sobix/i,
    /rbl\s+bank/i,
  ],
};

export const BALANCE_INQUIRY_PATTERNS = [
  /\byour\s+(?:account\s+)?balance\b/i,
  /\bavailable\s+balance\b/i,
  /\binr\s*([\d,]+\.?\d*)\s*is\s+(?:your\s+)?balance/i,
  /\bbalance\s+(?:is\s+)?(rs\.?|₹|inr)/i,
];

export const OTP_PATTERNS = [
  /\botp\b/i,
  /\boTP/i,
  /\bverification\s+code\b/i,
  /\baUTH\s+code/i,
  /\benter\s+the\s+otp/i,
  /\botp\s+for\s+your/i,
];

export const PROMOTIONAL_PATTERNS = [
  /\b(cashback|offer|discount|promo|deal|voucher|reward|referral|bonus|gift)\b/i,
  /\blimited\s+time\b/i,
  /\bact\s+now\b/i,
  /\bfree/i,
  /\bwin\b/i,
  /\blimit/i,
];

export const TIME_PATTERNS = [
  /\b(\d{1,2}:\d{2}(?::\d{2})?)\s*(?:am|pm)?\b/i,
  /\b(\d{1,2}\s*(?:am|pm))\b/i,
];

export const COMMON_MERCHANTS = new Set([
  'SWIGGY',
  'ZOMATO',
  'AMAZON',
  'FLIPKART',
  'UBER',
  'RAPIDO',
  'DMART',
  'BIGBASKET',
  'FOOD',
  'COFFEE',
  'DUNGEN',
  'NINTENDO',
  'FLIPkart',
  'AMAZON',
  'PAYTM',
  'PHONEPE',
  'GOOGLEPAY',
  'GPAY',
  'IPAY',
  'CRED',
  'NINTENDO',
  'SPOTLIGHT',
  'JIO',
  'VODAFONE',
  'JIOFORENSIC',
]);

export function normalizeMerchant(merchant: string): string {
  if (!merchant) return merchant;

  let normalized = merchant.trim().toUpperCase();

  for (const common of COMMON_MERCHANTS) {
    if (normalized.includes(common) || common.includes(normalized.replace(/[^A-Z]/g, ''))) {
      return common.charAt(0) + common.slice(1).toLowerCase();
    }
  }

  const normalizedLower = normalized.toLowerCase();
  if (normalizedLower.includes('swiggy')) return 'Swiggy';
  if (normalizedLower.includes('zomato')) return 'Zomato';
  if (normalizedLower.includes('amazon')) return 'Amazon';
  if (normalizedLower.includes('flipkart')) return 'Flipkart';
  if (normalizedLower.includes('uber')) return 'Uber';
  if (normalizedLower.includes('rapido')) return 'Rapido';
  if (normalizedLower.includes('dmart')) return 'DMart';
  if (normalizedLower.includes('bigbasket')) return 'BigBasket';
  if (normalizedLower.includes('nintendo')) return 'Nintendo';
  if (normalizedLower.includes('coffee')) return 'Coffee';
  if (normalizedLower.includes('bing')) return 'Bing';

  return normalized.charAt(0) + normalized.slice(1).replace(/[^A-Za-z\s]/g, '').trim();
}