import { redirect } from 'next/navigation';
import { AppFrame } from '@/components/layout/AppFrame';
import { AdminView } from '@/components/admin/AdminView';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type { PackageTier, Profile, SubscriptionStatus } from '@/lib/types';

type UserSettingsRow = { user_id: string; selected_plan: PackageTier; webhook_secret_hint: string | null };
type SubscriptionRow = { user_id: string; plan_id: PackageTier; status: SubscriptionStatus };
type ProfileRow = Pick<Profile, 'id' | 'email' | 'business_name' | 'role' | 'created_at' | 'webhook_enabled'>;

export default async function AdminPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single<Profile>();
  if (profile?.role !== 'admin') redirect('/dashboard');

  const admin = createAdminClient();
  const [
    { count: users },
    { count: transactions },
    { count: success },
    { count: webhookEvents },
    { data: recentUsers },
    { data: userSettings },
    { data: subscriptions },
    { data: recentEvents },
  ] = await Promise.all([
    admin.from('profiles').select('*', { count: 'exact', head: true }),
    admin.from('transactions').select('*', { count: 'exact', head: true }),
    admin.from('transactions').select('*', { count: 'exact', head: true }).eq('status', 'success'),
    admin.from('webhook_events').select('*', { count: 'exact', head: true }),
    admin.from('profiles').select('id,email,business_name,role,created_at,webhook_enabled').order('created_at', { ascending: false }).limit(20),
    admin.from('user_settings').select('user_id,selected_plan,webhook_secret_hint'),
    admin.from('subscriptions').select('user_id,plan_id,status'),
    admin.from('webhook_events').select('id,user_id,provider_name,status,created_at,ip_address').order('created_at', { ascending: false }).limit(8),
  ]);

  const settingsByUser = new Map((userSettings ?? []).map((row: UserSettingsRow) => [row.user_id, row]));
  const subscriptionsByUser = new Map((subscriptions ?? []).map((row: SubscriptionRow) => [row.user_id, row]));
  const managedUsers = ((recentUsers ?? []) as ProfileRow[]).map((row) => {
    const settings = settingsByUser.get(row.id);
    const subscription = subscriptionsByUser.get(row.id);
    return {
      ...row,
      selected_plan: subscription?.plan_id ?? settings?.selected_plan ?? 'starter',
      subscription_status: subscription?.status ?? 'trialing',
      api_key_hint: settings?.webhook_secret_hint ?? null,
    };
  });

  return (
    <AppFrame>
      <AdminView stats={{ users: users ?? 0, transactions: transactions ?? 0, success: success ?? 0, webhookEvents: webhookEvents ?? 0 }} users={managedUsers} events={recentEvents ?? []} />
    </AppFrame>
  );
}
