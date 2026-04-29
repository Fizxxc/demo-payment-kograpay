'use client';

import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, MessageCircle, ShieldCheck, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { PLAN_CATALOG, formatRupiah } from '@/lib/plans';
import type { PackageTier } from '@/lib/types';

export function PackagesView({ activePlan }: { activePlan: PackageTier }) {
  return (
    <div className="space-y-6">
      <motion.header
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] p-6"
      >
        <motion.div
          aria-hidden
          animate={{ x: [0, 18, 0], opacity: [0.25, 0.55, 0.25] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="float-right h-24 w-24 rounded-full bg-white/10 blur-2xl"
        />
        <div className="flex items-center gap-3">
          <Sparkles className="h-5 w-5" />
          <p className="text-sm uppercase tracking-[0.3em] text-white/40">Packages</p>
        </div>
        <h1 className="mt-3 text-3xl font-black">Pilih paket otomatisasi KOGRAPAY</h1>
        <p className="mt-2 max-w-3xl text-sm text-white/55">
          Setiap paket memiliki limit transaksi, jumlah device listener, retensi data, dan benefit berbeda. Tombol subscribe akan membuka halaman detail produk sebelum diarahkan ke WhatsApp admin untuk pembayaran.
        </p>
      </motion.header>

      <section className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
        {PLAN_CATALOG.map((plan, index) => {
          const isActive = activePlan === plan.id;
          return (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              whileHover={{ y: -6 }}
              transition={{ delay: index * 0.05 }}
              className={`rounded-[2rem] border p-6 ${isActive ? 'border-white bg-white text-black' : 'border-white/10 bg-white/[0.03] text-white'}`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black">{plan.name}</h2>
                {isActive ? <CheckCircle2 className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5 opacity-45" />}
              </div>
              <p className="mt-4 text-3xl font-black">{formatRupiah(plan.price_monthly)}</p>
              <p className="mt-2 text-sm opacity-60">{plan.transaction_limit.toLocaleString('id-ID')} transaksi/bulan</p>
              <p className="mt-1 text-sm opacity-60">{plan.webhook_limit_per_minute.toLocaleString('id-ID')} request webhook/menit</p>
              <ul className="mt-6 space-y-3 text-sm opacity-75">
                {plan.features.slice(0, 5).map((feature) => <li key={feature}>• {feature}</li>)}
              </ul>
              <Link
                href={`/packages/${plan.id}`}
                className={`mt-6 inline-flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${isActive ? 'bg-black text-white' : 'bg-white text-black'}`}
              >
                {isActive ? 'Lihat Paket Aktif' : 'Subscribe'} {isActive ? <ArrowRight className="h-4 w-4" /> : <MessageCircle className="h-4 w-4" />}
              </Link>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
}
