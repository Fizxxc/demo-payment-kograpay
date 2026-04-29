export function normalizeQrisPayload(value: string) {
  // QRIS EMV adalah TLV string. Nilai tag dapat memuat huruf, angka,
  // spasi merchant, titik, slash, dash, dan karakter printable aman.
  return value.replace(/[\r\n\t]+/g, '').trim();
}

export function validateQrisPayload(value: string) {
  const normalized = normalizeQrisPayload(value);

  if (!normalized) {
    return { ok: false as const, message: 'String QRIS wajib diisi.' };
  }

  if (!normalized.startsWith('000201')) {
    return { ok: false as const, message: 'String QRIS harus diawali dengan 000201.' };
  }

  if (normalized.length < 120) {
    return { ok: false as const, message: 'String QRIS terlalu pendek. Pastikan hasil scan QRIS lengkap.' };
  }

  if (normalized.length > 1800) {
    return { ok: false as const, message: 'String QRIS terlalu panjang. Pastikan yang ditempel hanya payload EMV QRIS.' };
  }

  // Izinkan ASCII printable termasuk spasi karena nama merchant/kota sering berisi spasi.
  if (!/^[\x20-\x7E]+$/.test(normalized)) {
    return { ok: false as const, message: 'String QRIS berisi karakter tidak valid. Gunakan payload EMV hasil scan/copy QRIS.' };
  }

  if (!normalized.includes('5802ID')) {
    return { ok: false as const, message: 'String QRIS belum terdeteksi sebagai QRIS Indonesia karena tag negara 5802ID tidak ditemukan.' };
  }

  if (!/6304[A-Fa-f0-9]{4}$/.test(normalized)) {
    return { ok: false as const, message: 'CRC QRIS tidak ditemukan. Pastikan string lengkap sampai 6304xxxx.' };
  }

  return { ok: true as const, value: normalized };
}

export function maskQrisPayload(value?: string | null) {
  if (!value) return 'Belum diatur';
  if (value.length < 24) return value;
  return `${value.slice(0, 12)}••••••${value.slice(-10)}`;
}

export function generateQrisKey(payload: string) {
  // FNV-1a 64-bit sederhana agar bisa dipakai di client tanpa Node crypto.
  let hash = 0xcbf29ce484222325n;
  const prime = 0x100000001b3n;
  for (const char of normalizeQrisPayload(payload)) {
    hash ^= BigInt(char.charCodeAt(0));
    hash = BigInt.asUintN(64, hash * prime);
  }
  return `qris_${hash.toString(16).padStart(16, '0')}`;
}
