'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, Smartphone } from 'lucide-react';

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

export function PwaPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [ua, setUa] = useState('');

  useEffect(() => {
    setUa(navigator.userAgent);
    const handler = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
      setVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handler);
    const installed = window.matchMedia('(display-mode: standalone)').matches;
    if (!installed) setVisible(true);

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const device = useMemo(() => {
    const isiOS = /iphone|ipad|ipod/i.test(ua);
    const isSafari = /^((?!chrome|android).)*safari/i.test(ua);
    const isAndroid = /android/i.test(ua);
    return { isiOS, isSafari, isAndroid };
  }, [ua]);

  async function install() {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-3xl border border-white/10 bg-black/90 p-4 shadow-glow backdrop-blur-xl">
      <div className="flex gap-3">
        <div className="rounded-2xl bg-white p-3 text-black"><Smartphone className="h-5 w-5" /></div>
        <div className="flex-1">
          <p className="font-bold">Install KOGRAPAY sebagai PWA</p>
          <p className="mt-1 text-sm text-white/60">
            {device.isiOS && device.isSafari
              ? 'iOS Safari: tap Share, lalu pilih Add to Home Screen.'
              : device.isAndroid
                ? 'Android Chrome: tap Install agar dashboard terasa seperti aplikasi native.'
                : 'Gunakan browser modern dan pilih install/add to home screen.'}
          </p>
          <div className="mt-3 flex gap-2">
            {deferredPrompt ? (
              <button onClick={install} className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black">
                <Download className="h-4 w-4" /> Install
              </button>
            ) : null}
            <button onClick={() => setVisible(false)} className="rounded-full border border-white/15 px-4 py-2 text-sm font-bold text-white/70">Nanti</button>
          </div>
        </div>
      </div>
    </div>
  );
}
