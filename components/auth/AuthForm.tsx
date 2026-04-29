'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Fingerprint, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { handleBiometricAuth } from '@/lib/webauthn';

type Props = { mode: 'login' | 'register' };

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const supabase = createClient();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const isLogin = mode === 'login';

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    try {
      const action = isLogin
        ? supabase.auth.signInWithPassword({ email, password })
        : supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/api/auth/callback` } });

      const { error } = await action;
      if (error) throw error;
      toast.success(isLogin ? 'Berhasil masuk.' : 'Akun dibuat. Cek email jika konfirmasi aktif.');
      router.push('/dashboard');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Autentikasi gagal.');
    } finally {
      setLoading(false);
    }
  }

  async function biometric() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Login dengan email/password dahulu sebelum mengaktifkan biometrik.');
      await handleBiometricAuth(isLogin ? 'login' : 'register', user.id, user.email ?? email);
      toast.success(isLogin ? 'Verifikasi biometrik berhasil.' : 'Biometrik berhasil didaftarkan.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Biometrik gagal.');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-6 py-12">
      <div className="w-full max-w-md rounded-[2rem] border border-white/10 bg-white/[0.035] p-8 shadow-glow">
        <Link href="/" className="text-xl font-black">KOGRAPAY</Link>
        <h1 className="mt-10 text-4xl font-black tracking-[-0.05em]">{isLogin ? 'Masuk' : 'Daftar Merchant'}</h1>
        <p className="mt-3 text-white/55">Kelola QRIS statis, webhook, dan transaksi realtime dalam satu dashboard.</p>

        <form onSubmit={submit} className="mt-8 space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-white/70">Email</span>
            <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required className="mt-2 w-full rounded-2xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white" />
          </label>
          <label className="block">
            <span className="text-sm font-semibold text-white/70">Password</span>
            <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required minLength={8} className="mt-2 w-full rounded-2xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white" />
          </label>
          <button disabled={loading} className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 font-black text-black disabled:opacity-60">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}{isLogin ? 'Masuk' : 'Buat Akun'}
          </button>
        </form>

        <button onClick={biometric} className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 font-bold text-white hover:bg-white/10">
          <Fingerprint className="h-5 w-5" /> {isLogin ? 'Verifikasi Biometrik' : 'Daftarkan Biometrik'}
        </button>

        <p className="mt-6 text-center text-sm text-white/55">
          {isLogin ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
          <Link className="font-bold text-white underline" href={isLogin ? '/register' : '/login'}>
            {isLogin ? 'Daftar' : 'Masuk'}
          </Link>
        </p>
      </div>
    </main>
  );
}
