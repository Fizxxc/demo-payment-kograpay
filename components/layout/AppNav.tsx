'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BarChart3, Cog, CreditCard, FileText, LayoutDashboard, Shield, UserCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const items = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, adminOnly: false },
  { href: '/transactions', label: 'Transaksi', icon: BarChart3, adminOnly: false },
  { href: '/settings', label: 'Settings QRIS', icon: Cog, adminOnly: false },
  { href: '/profile', label: 'Profile', icon: UserCircle, adminOnly: false },
  { href: '/packages', label: 'Paket', icon: CreditCard, adminOnly: false },
  { href: '/admin', label: 'Admin', icon: Shield, adminOnly: true },
  { href: '/docs', label: 'Docs', icon: FileText, adminOnly: false },
];

export function AppNav({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();
  const visibleItems = items.filter((item) => !item.adminOnly || isAdmin);

  return (
    <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] w-72 shrink-0 rounded-[2rem] border border-white/10 bg-black p-4 lg:block">
      <Link href="/dashboard" className="mb-8 flex items-center gap-3 px-3 py-2">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-white text-lg font-black text-black">K</div>
        <div>
          <p className="font-black tracking-tight">KOGRAPAY</p>
          <p className="text-xs text-white/50">QRIS Bridge OS</p>
        </div>
      </Link>
      <nav className="space-y-2">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition',
                active ? 'bg-white text-black' : 'text-white/65 hover:bg-white/10 hover:text-white',
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] p-4 text-xs text-white/55">
        Flow mudah: Upload QRIS → pilih paket → checkout WA admin → salin webhook → aktifkan listener HP → transaksi otomatis masuk.
      </div>
    </aside>
  );
}
