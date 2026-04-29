import type { ParsedNotification, TransactionStatus } from './types';

const SUCCESS_KEYWORDS = ['berhasil', 'masuk', 'diterima', 'pembayaran diterima', 'transfer masuk', 'uang masuk', 'received'];
const FAILED_KEYWORDS = ['gagal', 'dibatalkan', 'expired', 'kedaluwarsa'];

const PROVIDER_RULES = [
  { name: 'DANA', patterns: [/dana/i, /id\.dana/i] },
  { name: 'ShopeePay', patterns: [/shopee/i, /shopeepay/i] },
  { name: 'GoPay', patterns: [/gopay/i, /gojek/i] },
  { name: 'BCA', patterns: [/bca/i, /m-?bca/i, /mybca/i] },
  { name: 'Mandiri', patterns: [/mandiri/i, /livin/i] },
  { name: 'BRI', patterns: [/bri/i, /brimo/i] },
  { name: 'BNI', patterns: [/bni/i] },
  { name: 'OVO', patterns: [/ovo/i] },
];

function detectProvider(text: string, packageName?: string) {
  const haystack = `${text} ${packageName ?? ''}`;
  return PROVIDER_RULES.find((rule) => rule.patterns.some((pattern) => pattern.test(haystack)))?.name ?? 'Unknown';
}

function parseAmount(text: string) {
  const candidates = [
    /(?:rp|idr)\s*([0-9]{1,3}(?:[\.,][0-9]{3})+|[0-9]+)/i,
    /(?:sebesar|senilai|nominal|jumlah)\s*(?:rp|idr)?\s*([0-9]{1,3}(?:[\.,][0-9]{3})+|[0-9]+)/i,
    /([0-9]{1,3}(?:[\.,][0-9]{3})+)\s*(?:telah|berhasil|masuk|diterima)/i,
  ];

  for (const pattern of candidates) {
    const match = text.match(pattern);
    if (match?.[1]) {
      const normalized = match[1].replace(/[\.,]/g, '');
      const value = Number.parseInt(normalized, 10);
      if (Number.isFinite(value) && value > 0) return value;
    }
  }
  return 0;
}

function parseSender(text: string) {
  const patterns = [
    /(?:dari|from|pengirim|sender|oleh)\s+([A-Z0-9 ._'-]{3,40})(?:\s+(?:sebesar|rp|idr|telah|berhasil|masuk)|[\.,]|$)/i,
    /(?:transfer|uang)\s+masuk\s+dari\s+([A-Z0-9 ._'-]{3,40})/i,
    /([A-Z][A-Z0-9 ._'-]{2,35})\s+telah\s+membayar/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match?.[1]) return match[1].replace(/\s+/g, ' ').trim();
  }
  return null;
}

function parseStatus(text: string): { status: TransactionStatus; keywords: string[] } {
  const lower = text.toLowerCase();
  const failed = FAILED_KEYWORDS.filter((keyword) => lower.includes(keyword));
  if (failed.length > 0) return { status: 'failed', keywords: failed };
  const success = SUCCESS_KEYWORDS.filter((keyword) => lower.includes(keyword));
  if (success.length > 0) return { status: 'success', keywords: success };
  return { status: 'pending', keywords: [] };
}

export function parseNotification(input: { title?: string; body?: string; appName?: string; packageName?: string }): ParsedNotification {
  const merged = [input.appName, input.title, input.body].filter(Boolean).join(' | ');
  const providerName = detectProvider(merged, input.packageName);
  const amount = parseAmount(merged);
  const senderName = parseSender(merged);
  const { status, keywords } = parseStatus(merged);

  let confidence = 0.2;
  if (providerName !== 'Unknown') confidence += 0.25;
  if (amount > 0) confidence += 0.35;
  if (status !== 'pending') confidence += 0.15;
  if (senderName) confidence += 0.05;

  return {
    providerName,
    amount,
    senderName,
    status,
    confidence: Math.min(confidence, 0.99),
    matchedKeywords: keywords,
  };
}
