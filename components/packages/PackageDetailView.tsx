'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Check, MessageCircle, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';
import { buildWhatsAppCheckoutUrl, formatRupiah, getPlanBenefits } from '@/lib/plans';
import type { PackageTier, Profile } from '@/lib/types';

export function PackageDetailView({ planId, activePlan, profile }: { planId: PackageTier; activePlan: PackageTier; profile: Profile | null }) {
  const benefits = getPlanBenefits(planId);
  const plan = benefits.plan;
  const checkoutUrl = buildWhatsAppCheckoutUrl({
    planId,
    userEmail: profile?.email,
    businessName: profile?.business_name,
  });
  const isActive = activePlan === planId;

  return (
    <div className="space-y-6">
      <Link href="/packages" className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Kembali ke daftar paket
      </Link>

      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.03] p-6 md:p-8"
      >
        <motion.div
          aria-hidden
          animate={{ scale: [1, 1.08, 1], opacity: [0.2, 0.45, 0.2] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="float-right h-32 w-32 rounded-full bg-white/10 blur-3xl"
        />
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full border border-white/10 px-4 py-2 text-xs uppercase tracking-[0.25em] text-white/50">Produk Paket</span>
          {isActive && <span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-black">Paket Aktif</span>}
        </div>
        <h1 className="mt-5 text-4xl font-black tracking-tight md:text-5xl">{plan.name}</h1>
        <p className="mt-3 max-w-2xl text-sm text-white/55">
          Paket ini cocok untuk operasional QRIS bridge dengan kapasitas {plan.transaction_limit.toLocaleString('id-ID')} transaksi per bulan dan rate limit {plan.webhook_limit_per_minute.toLocaleString('id-ID')} request webhook per menit.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <Metric label="Harga" value={formatRupiah(plan.price_monthly)} />
          <Metric label="Transaksi" value={plan.transaction_limit.toLocaleString('id-ID')} />
          <Metric label="Webhook/min" value={plan.webhook_limit_per_minute.toLocaleString('id-ID')} />
          <Metric label="Retensi" value={benefits.retention} />
        </div>
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <motion.section initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
          <div className="mb-5 flex items-center gap-3">
            <Zap className="h-5 w-5" />
            <h2 className="text-xl font-black">Benefit yang didapat</h2>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {plan.features.map((feature) => (
              <motion.div key={feature} whileHover={{ x: 4 }} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-black p-4 text-sm text-white/75">
                <Check className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{feature}</span>
              </motion.div>
            ))}
          </div>
        </motion.section>

        <motion.aside initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 }} className="h-fit rounded-[2rem] border border-white/10 bg-white text-black p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-xl font-black">Checkout via WhatsApp</h2>
          </div>
          <p className="mt-3 text-sm text-black/60">
            Klik tombol di bawah untuk mengirim detail paket, harga, email akun, dan nama usaha ke admin. Admin akan mengirim instruksi pembayaran dan aktivasi paket.
          </p>
          <div className="mt-5 rounded-3xl bg-black p-4 text-white">
            <p className="text-xs uppercase tracking-[0.25em] text-white/40">Ringkasan</p>
            <p className="mt-2 text-2xl font-black">{plan.name}</p>
            <p className="mt-1 text-sm text-white/60">{formatRupiah(plan.price_monthly)}{plan.price_monthly === 0 ? ' / custom' : ' / bulan'}</p>
          </div>
          <a
            href={checkoutUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-black px-5 py-4 text-sm font-black text-white transition hover:scale-[1.02]"
          >
            <MessageCircle className="h-4 w-4" /> Lanjut Pembayaran ke WA Admin
          </a>
          <p className="mt-3 text-center text-xs text-black/45">Admin: 6288991114939</p>
        </motion.aside>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-white/35">{label}</p>
      <p className="mt-2 text-lg font-black text-white">{value}</p>
    </div>
  );
}
