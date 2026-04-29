import { redirect } from 'next/navigation';
import { AppFrame } from '@/components/layout/AppFrame';
import { PackagesView } from '@/components/packages/PackagesView';
import { createClient } from '@/lib/supabase/server';
import type { UserSettings } from '@/lib/types';

export default async function PackagesPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: settings } = await supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle<UserSettings>();
  return <AppFrame><PackagesView activePlan={settings?.selected_plan ?? 'starter'} /></AppFrame>;
}
