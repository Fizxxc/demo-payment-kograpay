'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { BellRing, CheckCircle2, ClipboardCopy, QrCode, Smartphone } from 'lucide-react';

const steps = [
  { title: 'Isi Profile Bisnis', body: 'Lengkapi nama usaha dan kontak agar audit transaksi mudah.', href: '/profile', icon: CheckCircle2 },
  { title: 'Upload QRIS', body: 'Masukkan gambar QRIS dan string EMV dari QRIS statis.', href: '/settings', icon: QrCode },
  { title: 'Pilih Package', body: 'Sesuaikan limit webhook dan volume transaksi.', href: '/packages', icon: ClipboardCopy },
  { title: 'Aktifkan Listener HP', body: 'Pasang Notification Forwarder lalu kirim ke webhook KOGRAPAY.', href: '/docs', icon: Smartphone },
  { title: 'Monitor Realtime', body: 'Dashboard akan bergerak otomatis saat transaksi sukses masuk.', href: '/dashboard', icon: BellRing },
];

export function OnboardingFlow() {
  return (
    <div className="grid gap-4 md:grid-cols-5">
      {steps.map((step, index) => {
        const Icon = step.icon;
        return (
          <motion.div key={step.title} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} className="rounded-[1.6rem] border border-white/10 bg-white/[0.03] p-4">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-black"><Icon className="h-5 w-5" /></div>
            <p className="text-xs font-black text-white/40">STEP {index + 1}</p>
            <h3 className="mt-1 font-black">{step.title}</h3>
            <p className="mt-2 text-xs leading-5 text-white/50">{step.body}</p>
            <Link href={step.href} className="mt-4 inline-flex text-xs font-bold underline decoration-white/30">Buka</Link>
          </motion.div>
        );
      })}
    </div>
  );
}
