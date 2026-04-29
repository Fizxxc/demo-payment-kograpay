import type { ReactNode } from 'react';
import { createClient } from '@/lib/supabase/server';
import type { Profile } from '@/lib/types';
import { AppNav } from './AppNav';

export async function AppFrame({ children }: { children: ReactNode }) {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let isAdmin = false;

  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle<Pick<Profile, 'role'>>();
    isAdmin = profile?.role === 'admin';
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <AppNav isAdmin={isAdmin} />
        <section className="min-w-0 flex-1">{children}</section>
      </div>
    </main>
  );
}
