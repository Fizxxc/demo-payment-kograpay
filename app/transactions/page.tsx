import { redirect } from 'next/navigation';
import { AppFrame } from '@/components/layout/AppFrame';
import { createClient } from '@/lib/supabase/server';
import type { Transaction } from '@/lib/types';

export default async function TransactionsPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login');
  const { data } = await supabase.from('transactions').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(100);
  const transactions = (data ?? []) as Transaction[];
  return (
    <AppFrame>
      <div className="space-y-6">
        <header className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6"><p className="text-sm uppercase tracking-[0.3em] text-white/40">Transactions</p><h1 className="mt-2 text-3xl font-black">Riwayat Transaksi</h1><p className="mt-2 text-sm text-white/55">100 transaksi terbaru dari webhook listener.</p></header>
        <section className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03]">
          <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead className="bg-white text-black"><tr><th className="p-4 text-left">Waktu</th><th className="p-4 text-left">Provider</th><th className="p-4 text-left">Pengirim</th><th className="p-4 text-right">Nominal</th><th className="p-4 text-right">Status</th></tr></thead><tbody>{transactions.map((tx) => <tr key={tx.id} className="border-t border-white/10"><td className="p-4 text-white/60">{new Date(tx.created_at).toLocaleString('id-ID')}</td><td className="p-4 font-bold">{tx.provider_name}</td><td className="p-4 text-white/70">{tx.sender_name ?? '-'}</td><td className="p-4 text-right font-black">Rp{tx.amount.toLocaleString('id-ID')}</td><td className="p-4 text-right">{tx.status}</td></tr>)}</tbody></table></div>
        </section>
      </div>
    </AppFrame>
  );
}
