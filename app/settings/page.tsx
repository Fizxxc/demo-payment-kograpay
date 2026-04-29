import { redirect } from 'next/navigation';
import { AppFrame } from '@/components/layout/AppFrame';
import { SettingsView } from '@/components/settings/SettingsView';
import { createClient } from '@/lib/supabase/server';
import type { UserSettings } from '@/lib/types';

export default async function SettingsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const { data: settings } = await supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle<UserSettings>();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  return (
    <AppFrame>
      <SettingsView initialSettings={settings ?? null} userId={user.id} webhookUrl={`${siteUrl}/api/webhook/v1`} />
    </AppFrame>
  );
}
