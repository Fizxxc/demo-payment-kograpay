'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Loader2, Save, ShieldAlert, UsersRound, Webhook } from 'lucide-react';
import { toast } from 'sonner';
import { PLAN_CATALOG, formatRupiah } from '@/lib/plans';
import type { PackageTier, SubscriptionStatus } from '@/lib/types';

type AdminStats = { users: number; transactions: number; success: number; webhookEvents: number };
type ManagedUser = {
  id: string;
  email: string;
  business_name: string | null;
  role: string;
  created_at: string;
  selected_plan: PackageTier;
  subscription_status: SubscriptionStatus;
  webhook_enabled: boolean;
  api_key_hint: string | null;
};
type RecentEvent = { id: string; user_id: string | null; provider_name: string | null; status: string; created_at: string; ip_address: string | null };

type UserDraft = { plan_id: PackageTier; status: SubscriptionStatus };

export function AdminView({ stats, users, events }: { stats: AdminStats; users: ManagedUser[]; events: RecentEvent[] }) {
  const [drafts, setDrafts] = useState<Record<string, UserDraft>>(() => Object.fromEntries(users.map((user) => [user.id, { plan_id: user.selected_plan, status: user.subscription_status }])));
  const [savingId, setSavingId] = useState<string | null>(null);

  const cards = [
    { label: 'Users', value: stats.users, icon: UsersRound },
    { label: 'Transaksi', value: stats.transactions, icon: Activity },
    { label: 'Sukses', value: stats.success, icon: ShieldAlert },
    { label: 'Webhook Events', value: stats.webhookEvents, icon: Webhook },
  ];

  const planMap = useMemo(() => Object.fromEntries(PLAN_CATALOG.map((plan) => [plan.id, plan])), []);

  function updateDraft(userId: string, patch: Partial<UserDraft>) {
    setDrafts((current) => ({ ...current, [userId]: { ...current[userId], ...patch } }));
  }

  async function savePlan(userId: string) {
    const draft = drafts[userId];
    if (!draft) return;
    setSavingId(userId);
    try {
      const response = await fetch(`/api/admin/users/${userId}/plan`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      const json = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !json.ok) throw new Error(json.error ?? 'Gagal update paket.');
      toast.success('Paket user berhasil diperbarui.');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Gagal update paket.');
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <motion.header initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
        <p className="text-sm uppercase tracking-[0.3em] text-white/40">Admin</p>
        <h1 className="mt-2 text-3xl font-black">Control Center</h1>
        <p className="mt-2 text-sm text-white/55">Kontrol paket user, status subscription, transaksi, webhook event, dan audit operasional.</p>
      </motion.header>

      <section className="grid gap-4 md:grid-cols-4">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return <motion.div key={card.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5"><Icon className="h-5 w-5 text-white/50" /><p className="mt-5 text-3xl font-black">{card.value.toLocaleString('id-ID')}</p><p className="mt-1 text-sm text-white/50">{card.label}</p></motion.div>;
        })}
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
        <h2 className="mb-4 text-xl font-black">Kontrol Paket User</h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.2em] text-white/35">
              <tr>
                <th className="px-3 py-3">User</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Paket</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Benefit</th>
                <th className="px-3 py-3">API Key</th>
                <th className="px-3 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {users.map((user) => {
                const draft = drafts[user.id] ?? { plan_id: user.selected_plan, status: user.subscription_status };
                const plan = planMap[draft.plan_id];
                return (
                  <tr key={user.id} className="align-top">
                    <td className="px-3 py-4"><p className="font-bold">{user.email}</p><p className="text-xs text-white/45">{user.business_name ?? 'Belum isi bisnis'}</p></td>
                    <td className="px-3 py-4"><span className="rounded-full border border-white/10 px-3 py-1 text-xs">{user.role}</span></td>
                    <td className="px-3 py-4">
                      <select value={draft.plan_id} onChange={(event) => updateDraft(user.id, { plan_id: event.target.value as PackageTier })} className="rounded-2xl border border-white/10 bg-black px-3 py-2 text-white outline-none">
                        {PLAN_CATALOG.map((planOption) => <option key={planOption.id} value={planOption.id}>{planOption.name}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-4">
                      <select value={draft.status} onChange={(event) => updateDraft(user.id, { status: event.target.value as SubscriptionStatus })} className="rounded-2xl border border-white/10 bg-black px-3 py-2 text-white outline-none">
                        {['trialing', 'active', 'past_due', 'cancelled'].map((status) => <option key={status} value={status}>{status}</option>)}
                      </select>
                    </td>
                    <td className="px-3 py-4 text-xs text-white/55">
                      <p>{formatRupiah(plan.price_monthly)} / bulan</p>
                      <p>{plan.transaction_limit.toLocaleString('id-ID')} trx • {plan.webhook_limit_per_minute} webhook/menit</p>
                    </td>
                    <td className="px-3 py-4 text-xs text-white/55">{user.api_key_hint ?? 'Belum dibuat'}</td>
                    <td className="px-3 py-4">
                      <button onClick={() => savePlan(user.id)} disabled={savingId === user.id} className="inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2 font-bold text-black disabled:opacity-50">
                        {savingId === user.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Simpan
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6"><h2 className="mb-4 text-xl font-black">User Terbaru</h2><div className="space-y-3">{users.slice(0, 8).map((user) => <div key={user.id} className="rounded-2xl bg-black p-4"><p className="font-bold">{user.email}</p><p className="text-sm text-white/50">{user.business_name ?? 'Belum isi bisnis'} • {user.selected_plan} • {user.subscription_status}</p></div>)}</div></div>
        <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6"><h2 className="mb-4 text-xl font-black">Webhook Terbaru</h2><div className="space-y-3">{events.map((event) => <div key={event.id} className="rounded-2xl bg-black p-4"><p className="font-bold">{event.provider_name ?? 'Unknown'} • {event.status}</p><p className="text-sm text-white/50">{event.ip_address ?? '-'} • {new Date(event.created_at).toLocaleString('id-ID')}</p></div>)}</div></div>
      </section>
    </div>
  );
}
