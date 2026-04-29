import Link from 'next/link';
import { ArrowRight, Bell, ShieldCheck, Zap } from 'lucide-react';
import { Mascot } from '@/components/Mascot';
import { PwaPrompt } from '@/components/PwaPrompt';

export default function HomePage() {
  return (
    <main className="min-h-screen px-6 py-8">
      <nav className="mx-auto flex max-w-6xl items-center justify-between">
        <Link href="/" className="text-xl font-black tracking-tight">KOGRAPAY</Link>
        <div className="flex items-center gap-3 text-sm">
          <Link href="/docs" className="text-white/70 hover:text-white">Docs</Link>
          <Link href="/login" className="rounded-full border border-white/15 px-4 py-2 hover:bg-white hover:text-black">Masuk</Link>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl items-center gap-12 py-24 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <div className="mb-6 inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/70">
            QRIS statis, pengalaman otomatis seperti payment gateway.
          </div>
          <h1 className="max-w-4xl text-5xl font-black tracking-[-0.06em] text-white md:text-7xl">
            Jembatani notifikasi HP menjadi transaksi realtime.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/65">
            KOGRAPAY menerima notifikasi DANA, ShopeePay, GoPay, BCA, dan Mandiri dari Android/iOS listener, memparse nominal, lalu memperbarui status pembayaran secara live.
          </p>
          <div className="mt-10 flex flex-wrap gap-4">
            <Link href="/register" className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-black transition hover:scale-[1.02]">
              Mulai Sekarang <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </Link>
            <Link href="/docs" className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-bold text-white hover:bg-white/10">
              Lihat Dokumentasi
            </Link>
          </div>
        </div>

        <div className="glass-card rounded-[2rem] p-8">
          <Mascot />
          <div className="mt-8 grid gap-3">
            {[
              ['Webhook Aman', ShieldCheck],
              ['Realtime Toast + Ding', Zap],
              ['Listener Notifikasi', Bell]
            ].map(([title, Icon]) => (
              <div key={String(title)} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-black p-4">
                <Icon className="h-5 w-5" />
                <span className="font-semibold">{String(title)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <PwaPrompt />
    </main>
  );
}
