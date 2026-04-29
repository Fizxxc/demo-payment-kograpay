// lib/qris.ts

export type QrisProviderHint =
  | 'DANA'
  | 'GoPay'
  | 'ShopeePay'
  | 'OVO'
  | 'BCA'
  | 'Mandiri'
  | 'BRI'
  | 'BNI'
  | 'QRIS'
  | 'Unknown';

export type QrisValidationResult =
  | {
      ok: true;
      value: string;
      providerHint: QrisProviderHint;
      message: string;
    }
  | {
      ok: false;
      value: '';
      providerHint: QrisProviderHint;
      message: string;
    };

export function normalizeQrisPayload(value: string) {
  return value
    .trim()
    .replace(/\r?\n|\r/g, '')
    .replace(/\t/g, '')
    .replace(/\s{2,}/g, ' ');
}

export function detectQrisProvider(payload: string): QrisProviderHint {
  const upper = payload.toUpperCase();

  if (upper.includes('ID.DANA.WWW') || upper.includes('DANA')) {
    return 'DANA';
  }

  if (
    upper.includes('GOPAY') ||
    upper.includes('GOJEK') ||
    upper.includes('ID.GOJEK') ||
    upper.includes('ID.GOPAY') ||
    upper.includes('COM.GO-JEK.WWW')
  ) {
    return 'GoPay';
  }

  if (
    upper.includes('SHOPEE') ||
    upper.includes('SHOPEEPAY') ||
    upper.includes('ID.SHOPEE')
  ) {
    return 'ShopeePay';
  }

  if (upper.includes('OVO') || upper.includes('ID.OVO')) {
    return 'OVO';
  }

  if (upper.includes('BCA') || upper.includes('BANKCENTRALASIA')) {
    return 'BCA';
  }

  if (upper.includes('MANDIRI') || upper.includes('LIVIN')) {
    return 'Mandiri';
  }

  if (upper.includes('BRI') || upper.includes('BRIMO')) {
    return 'BRI';
  }

  if (upper.includes('BNI')) {
    return 'BNI';
  }

  if (
    upper.includes('ID.CO.QRIS.WWW') ||
    upper.includes('QRIS') ||
    upper.includes('ID.CO')
  ) {
    return 'QRIS';
  }

  return 'Unknown';
}

export function getEmvTagValue(payload: string, targetTag: string) {
  let index = 0;

  while (index + 4 <= payload.length) {
    const tag = payload.slice(index, index + 2);
    const lengthRaw = payload.slice(index + 2, index + 4);
    const length = Number(lengthRaw);

    if (!Number.isFinite(length) || length < 0) {
      return null;
    }

    const valueStart = index + 4;
    const valueEnd = valueStart + length;

    if (valueEnd > payload.length) {
      return null;
    }

    const value = payload.slice(valueStart, valueEnd);

    if (tag === targetTag) {
      return value;
    }

    index = valueEnd;
  }

  return null;
}

export function validateQrisPayload(value: string): QrisValidationResult {
  const payload = normalizeQrisPayload(value);
  const providerHint = detectQrisProvider(payload);

  if (!payload) {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'String QRIS wajib diisi.',
    };
  }

  if (!payload.startsWith('000201')) {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'String QRIS harus diawali dengan 000201.',
    };
  }

  if (!payload.includes('010211') && !payload.includes('010212')) {
    return {
      ok: false,
      value: '',
      providerHint,
      message:
        'String QRIS harus memiliki Point of Initiation Method 010211 atau 010212.',
    };
  }

  /**
   * QRIS tidak hanya angka. Bisa mengandung huruf, titik, slash,
   * nama merchant, kota, domain provider, dan spasi.
   */
  const safeChars = /^[A-Za-z0-9 ._\-/:]+$/;

  if (!safeChars.test(payload)) {
    return {
      ok: false,
      value: '',
      providerHint,
      message:
        'String QRIS mengandung karakter yang tidak didukung. Gunakan payload EMV original.',
    };
  }

  const currency = getEmvTagValue(payload, '53');
  const country = getEmvTagValue(payload, '58');
  const merchantName = getEmvTagValue(payload, '59');
  const merchantCity = getEmvTagValue(payload, '60');
  const crc = getEmvTagValue(payload, '63');

  if (currency !== '360') {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'QRIS harus menggunakan currency IDR dengan tag 53 bernilai 360.',
    };
  }

  if (country !== 'ID') {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'QRIS harus menggunakan country code ID pada tag 58.',
    };
  }

  if (!merchantName) {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'Nama merchant pada tag 59 tidak ditemukan.',
    };
  }

  if (!merchantCity) {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'Kota merchant pada tag 60 tidak ditemukan.',
    };
  }

  if (!crc || crc.length !== 4) {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'CRC pada tag 63 tidak valid.',
    };
  }

  const hasMerchantAccountInfo = Array.from({ length: 26 }, (_, index) => {
    const tagNumber = 26 + index;
    return String(tagNumber).padStart(2, '0');
  }).some((tag) => getEmvTagValue(payload, tag));

  if (!hasMerchantAccountInfo) {
    return {
      ok: false,
      value: '',
      providerHint,
      message: 'Merchant Account Information QRIS tidak ditemukan.',
    };
  }

  return {
    ok: true,
    value: payload,
    providerHint,
    message: `QRIS valid. Provider terdeteksi: ${providerHint}.`,
  };
}

export function isValidQrisPayload(value: string) {
  return validateQrisPayload(value).ok;
}

export function maskQrisPayload(payload: string) {
  const normalized = normalizeQrisPayload(payload);

  if (normalized.length <= 28) {
    return normalized;
  }

  return `${normalized.slice(0, 14)}...${normalized.slice(-10)}`;
}

export function createQrisKey(userId: string) {
  return `qris_${userId.replaceAll('-', '')}`;
}

/**
 * Alias compatibility untuk kode lama.
 */
export function generateQrisKey(value: string) {
  if (value.includes('-')) {
    return createQrisKey(value);
  }

  return `qris_${value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 32)}`;
}