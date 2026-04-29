'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, Banknote, Clock3, QrCode, TrendingUp } from 'lucide-react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import { useTransactionListener } from '@/hooks/useTransactionListener';
import type { Transaction } from '@/lib/types';
import { PaymentPopUp } from './PaymentPopUp';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';

export function DashboardView({ userId }: { userId: string }) {
  const supabase = createClient();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPayment, setShowPayment] = useState(false);

  useTransactionListener(userId, (tx) => {
    setTransactions((current) => [tx, ...current.filter((item) => item.id !== tx.id)].slice(0, 20));
    if (tx.status === 'success') toast.success(`Pembayaran masuk Rp${tx.amount.toLocaleString('id-ID')}`);
  });

  useEffect(() => {
    async function fetchTransactions() {
      setLoading(true);
      const { data, error } = await supabase.from('transactions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(20);
      if (error) toast.error(error.message);
      setTransactions((data ?? []) as Transaction[]);
      setLoading(false);
    }
    fetchTransactions();
  }, [supabase, userId]);

  const stats = useMemo(() => {
    const total = transactions.reduce((sum, tx) => tx.status === 'success' ? sum + tx.amount : sum, 0);
    const success = transactions.filter((tx) => tx.status === 'success').length;
    const pending = transactions.filter((tx) => tx.status === 'pending').length;
    return { total, success, pending, count: transactions.length };
  }, [transactions]);

  const cards = [
    { label: 'Total sukses', value: `Rp${stats.total.toLocaleString('id-ID')}`, icon: Banknote },
    { label: 'Transaksi sukses', value: stats.success.toString(), icon: TrendingUp },
    { label: 'Pending', value: stats.pending.toString(), icon: Clock3 },
    { label: 'Webhook masuk', value: stats.count.toString(), icon: Activity },
  ];

  return (
    <div className="space-y-6">
      <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div><p className="text-sm uppercase tracking-[0.3em] text-white/40">Dashboard</p><h1 className="mt-2 text-3xl font-black">Realtime Payment Bridge</h1><p className="mt-2 text-sm text-white/55">Pantau notifikasi HP yang dikonversi menjadi transaksi QRIS otomatis.</p></div>
          <button onClick={() => setShowPayment(true)} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-black"><QrCode className="h-4 w-4" /> Tampilkan QRIS</button>
        </div>
      </motion.header>

      <OnboardingFlow />

      <section className="grid gap-4 md:grid-cols-4">
        {cards.map((card, index) => { const Icon = card.icon; return <motion.div key={card.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-5"><Icon className="h-5 w-5 text-white/45" /><p className="mt-5 text-2xl font-black">{card.value}</p><p className="mt-1 text-sm text-white/50">{card.label}</p></motion.div>; })}
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
        <h2 className="mb-4 text-xl font-black">Transaksi terbaru</h2>
        {loading ? <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-2xl bg-white/10" />)}</div> : (
          <div className="space-y-3">
            {transactions.map((tx) => <div key={tx.id} className="flex flex-col justify-between gap-3 rounded-2xl bg-black p-4 md:flex-row md:items-center"><div><p className="font-bold">{tx.provider_name ?? 'Unknown'} • {tx.sender_name ?? 'Tanpa nama'}</p><p className="text-xs text-white/45">{new Date(tx.created_at).toLocaleString('id-ID')}</p></div><div className="text-left md:text-right"><p className="font-black">Rp{tx.amount.toLocaleString('id-ID')}</p><span className={`text-xs ${tx.status === 'success' ? 'text-emerald-300' : tx.status === 'failed' ? 'text-red-300' : 'text-yellow-300'}`}>{tx.status}</span></div></div>)}
            {transactions.length === 0 && <p className="rounded-2xl bg-black p-5 text-sm text-white/50">Belum ada transaksi. Aktifkan webhook di aplikasi Notification Forwarder.</p>}
          </div>
        )}
      </section>
      <PaymentPopUp open={showPayment} onClose={() => setShowPayment(false)} userId={userId} />
    </div>
  );
}
