'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Building2, Loader2, Save, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import type { Profile } from '@/lib/types';

export function ProfileView({ profile }: { profile: Profile }) {
  const supabase = createClient();
  const [fullName, setFullName] = useState(profile.full_name ?? '');
  const [businessName, setBusinessName] = useState(profile.business_name ?? '');
  const [phone, setPhone] = useState(profile.phone ?? '');
  const [loading, setLoading] = useState(false);

  async function saveProfile() {
    setLoading(true);
    try {
      const { error } = await supabase.from('profiles').update({ full_name: fullName, business_name: businessName, phone }).eq('id', profile.id);
      if (error) throw error;
      toast.success('Profile berhasil diperbarui.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal menyimpan profile.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <header className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-white/40">Profile</p>
        <h1 className="mt-2 text-3xl font-black">Identitas Bisnis</h1>
        <p className="mt-2 text-sm text-white/55">Data ini dipakai untuk audit, tampilan invoice internal, dan identifikasi owner QRIS.</p>
      </header>
      <section className="grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
          <div className="grid h-28 w-28 place-items-center rounded-[2rem] bg-white text-black"><UserRound className="h-12 w-12" /></div>
          <h2 className="mt-6 text-xl font-black">{profile.email}</h2>
          <p className="mt-2 text-sm text-white/50">Role: <span className="font-bold text-white">{profile.role}</span></p>
          <p className="mt-1 text-sm text-white/50">Webhook: {profile.webhook_enabled ? 'Aktif' : 'Nonaktif'}</p>
        </div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-6 flex items-center gap-3"><Building2 className="h-5 w-5" /><h2 className="text-xl font-black">Detail</h2></div>
          <div className="grid gap-4">
            <label><span className="mb-2 block text-sm text-white/60">Nama lengkap</span><input value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white" /></label>
            <label><span className="mb-2 block text-sm text-white/60">Nama bisnis</span><input value={businessName} onChange={(e) => setBusinessName(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white" /></label>
            <label><span className="mb-2 block text-sm text-white/60">Nomor WhatsApp</span><input value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full rounded-2xl border border-white/10 bg-black px-4 py-3 outline-none focus:border-white" /></label>
          </div>
          <button onClick={saveProfile} disabled={loading} className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-3 font-bold text-black disabled:opacity-50">{loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Simpan Profile</button>
        </div>
      </section>
    </motion.div>
  );
}
