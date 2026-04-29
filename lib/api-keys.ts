// lib/api-keys.ts

import crypto from 'crypto';

const API_KEY_PREFIX = 'kgp_live_';

function getApiKeyPepper() {
  return (
    process.env.API_KEY_PEPPER ||
    process.env.WEBHOOK_SHARED_SECRET ||
    'kograpay-local-dev-pepper'
  );
}

export function generateApiKey() {
  const random = crypto.randomBytes(32).toString('hex');
  return `${API_KEY_PREFIX}${random}`;
}

export function hashApiKey(apiKey: string) {
  return crypto
    .createHmac('sha256', getApiKeyPepper())
    .update(apiKey)
    .digest('hex');
}

export function isValidApiKeyFormat(apiKey: string) {
  return apiKey.startsWith(API_KEY_PREFIX) && apiKey.length >= 40;
}

export function createApiKeyHint(apiKey: string) {
  if (apiKey.length <= 16) {
    return 'kgp_live_****';
  }

  return `${apiKey.slice(0, 12)}...${apiKey.slice(-6)}`;
}