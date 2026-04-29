import { notFound, redirect } from 'next/navigation';
import { AppFrame } from '@/components/layout/AppFrame';
import { PackageDetailView } from '@/components/packages/PackageDetailView';
import { PLAN_CATALOG } from '@/lib/plans';
import { createClient } from '@/lib/supabase/server';
import type { PackageTier, Profile, UserSettings } from '@/lib/types';

export default async function PackageDetailPage({ params }: { params: { planId: string } }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');

  const planId = params.planId as PackageTier;
  if (!PLAN_CATALOG.some((plan) => plan.id === planId)) notFound();

  const [{ data: settings }, { data: profile }] = await Promise.all([
    supabase.from('user_settings').select('*').eq('user_id', user.id).maybeSingle<UserSettings>(),
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle<Profile>(),
  ]);

  return (
    <AppFrame>
      <PackageDetailView planId={planId} activePlan={settings?.selected_plan ?? 'starter'} profile={profile ?? null} />
    </AppFrame>
  );
}
