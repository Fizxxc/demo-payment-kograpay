// app/settings/page.tsx

import { redirect } from 'next/navigation';

import { AppFrame } from '@/components/layout/AppFrame';
import { SettingsView } from '@/components/settings/SettingsView';
import { createClient } from '@/lib/supabase/server';

export default async function SettingsPage() {
  const supabase = createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: settings } = await supabase
    .from('user_settings')
    .select(
      `
    user_id,
    qris_payload,
    qris_image_url,
    qris_key,
    selected_plan,
    webhook_secret_hint,
    notification_sound_enabled,
    realtime_toast_enabled,
    success_keywords,
    allowed_providers,
    created_at,
    updated_at
  `,
    )
    .eq('user_id', user.id)
    .maybeSingle();
  const appUrl =
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.VERCEL_URL ||
    'http://localhost:3000';

  const normalizedAppUrl = appUrl.startsWith('http')
    ? appUrl
    : `https://${appUrl}`;

  return (
    <AppFrame>
      <SettingsView
        initialSettings={settings}
        userId={user.id}
        webhookUrl={`${normalizedAppUrl}/api/webhook/v1`}
      />
    </AppFrame>
  );
}