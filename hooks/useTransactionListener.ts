'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { createClient } from '@/lib/supabase/client';
import type { Transaction } from '@/lib/types';
import { formatRupiah } from '@/lib/utils';

export function useTransactionListener(userId: string, onChange?: (transaction: Transaction) => void) {
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel(`transactions:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'transactions', filter: `user_id=eq.${userId}` },
        (payload) => {
          const transaction = payload.new as Transaction;
          onChange?.(transaction);

          if (transaction.status === 'success') {
            toast.success(`Pembayaran masuk ${formatRupiah(transaction.amount)}`, {
              description: transaction.sender_name ? `Dari ${transaction.sender_name}` : transaction.provider_name ?? undefined
            });
            void playDing();
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, onChange]);
}

async function playDing() {
  try {
    const audio = new Audio('/sounds/ding.wav');
    audio.volume = 0.75;
    await audio.play();
  } catch {
    // Browser dapat memblokir autoplay. Toast tetap muncul.
  }
}
