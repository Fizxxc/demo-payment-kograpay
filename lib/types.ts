export type TransactionStatus = 'pending' | 'success' | 'failed';
export type UserRole = 'user' | 'admin';
export type PackageTier = 'starter' | 'growth' | 'scale' | 'enterprise';
export type SubscriptionStatus = 'trialing' | 'active' | 'past_due' | 'cancelled';

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  business_name: string | null;
  phone: string | null;
  role: UserRole;
  api_key_hash: string | null;
  webhook_enabled: boolean;
  onboarding_completed: boolean;
  created_at: string;
  updated_at: string;
};

export type Plan = {
  id: PackageTier;
  name: string;
  price_monthly: number;
  transaction_limit: number;
  webhook_limit_per_minute: number;
  features: string[];
  is_active: boolean;
};

export type UserSettings = {
  user_id: string;
  qris_payload: string | null;
  qris_image_url: string | null;
  qris_key: string | null;
  selected_plan: PackageTier;
  webhook_secret_hint: string | null;
  notification_sound_enabled: boolean;
  realtime_toast_enabled: boolean;
  success_keywords: string[];
  allowed_providers: string[];
  created_at: string;
  updated_at: string;
};

export type Subscription = {
  id: string;
  user_id: string;
  plan_id: PackageTier;
  status: SubscriptionStatus;
  current_period_start: string;
  current_period_end: string;
};

export type Transaction = {
  id: string;
  user_id: string;
  amount: number;
  sender_name: string | null;
  provider_name: string | null;
  status: TransactionStatus;
  qris_payload_snapshot: string | null;
  raw_notification: Record<string, unknown>;
  created_at: string;
};

export type NotificationPayload = {
  user_id?: string;
  package_name?: string;
  app_name?: string;
  title: string;
  body: string;
  received_at?: string;
  device_id?: string;
  [key: string]: unknown;
};

export type ParsedNotification = {
  providerName: string;
  amount: number;
  senderName: string | null;
  status: TransactionStatus;
  confidence: number;
  matchedKeywords: string[];
};
