import { redirect } from 'next/navigation';
import { AppFrame } from '@/components/layout/AppFrame';
import { ProfileView } from '@/components/profile/ProfileView';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';

export default async function ProfilePage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single<Profile>();
  if (!profile) redirect('/login');
  return <AppFrame><ProfileView profile={profile} /></AppFrame>;
}
