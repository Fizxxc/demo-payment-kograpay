import crypto from 'crypto';

export function generateWebhookSecret() {
  return `kgp_live_${crypto.randomBytes(32).toString('hex')}`;
}

export function hashSecret(secret: string) {
  return crypto.createHash('sha256').update(secret).digest('hex');
}

export function getSecretHint(secret: string) {
  return `${secret.slice(0, 12)}••••${secret.slice(-6)}`;
}

export function timingSafeEqualHash(inputSecret: string, storedHash?: string | null) {
  if (!storedHash) return false;
  const inputHash = hashSecret(inputSecret);
  const left = Buffer.from(inputHash, 'hex');
  const right = Buffer.from(storedHash, 'hex');
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}
