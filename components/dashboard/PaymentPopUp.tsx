'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, QrCode } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { UserSettings } from '@/lib/types';
import { maskQrisPayload } from '@/lib/qris';

export function PaymentPopUp({ open, onClose, userId }: { open: boolean; onClose: () => void; userId: string }) {
  const [settings, setSettings] = useState<UserSettings | null>(null);

  useEffect(() => {
    if (!open) return;
    const supabase = createClient();
    supabase.from('user_settings').select('*').eq('user_id', userId).maybeSingle<UserSettings>().then(({ data }) => setSettings(data ?? null));
  }, [open, userId]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 grid place-items-center bg-black/80 p-4 backdrop-blur-xl">
          <motion.div initial={{ scale: 0.9, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} transition={{ type: 'spring', stiffness: 220, damping: 20 }} className="w-full max-w-md rounded-[2rem] border border-white/10 bg-black p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between"><div><h2 className="text-2xl font-black">QRIS KOGRAPAY</h2><p className="text-sm text-white/50">Scan untuk pembayaran</p></div><button onClick={onClose} className="rounded-full border border-white/10 p-2 hover:bg-white hover:text-black"><X className="h-5 w-5" /></button></div>
            <div className="grid aspect-square place-items-center rounded-[2rem] bg-white p-4 text-black">
              {settings?.qris_image_url ? <img src={settings.qris_image_url} alt="QRIS" className="max-h-full max-w-full rounded-2xl object-contain" /> : <div className="text-center"><QrCode className="mx-auto h-24 w-24 opacity-30" /><p className="mt-4 text-sm font-bold">QRIS belum diupload</p></div>}
            </div>
            <p className="mt-4 break-all rounded-2xl border border-white/10 bg-white/[0.03] p-3 font-mono text-xs text-white/50">{settings?.qris_payload
              ? maskQrisPayload(settings.qris_payload)
              : 'QRIS belum disetel'}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
