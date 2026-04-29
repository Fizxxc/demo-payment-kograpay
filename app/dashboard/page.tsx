import { redirect } from 'next/navigation';
import { AppFrame } from '@/components/layout/AppFrame';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { createClient } from '@/lib/supabase/server';

export default async function DashboardPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  return <AppFrame><DashboardView userId={user.id} /></AppFrame>;
}
