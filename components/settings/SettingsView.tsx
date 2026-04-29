'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Copy,
  ImageUp,
  KeyRound,
  Loader2,
  QrCode,
  RefreshCcw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';

import { createClient } from '@/lib/supabase/client';
import { formatRupiah, getPlanBenefits } from '@/lib/plans';
import {
  createQrisKey,
  maskQrisPayload,
  validateQrisPayload,
} from '@/lib/qris';
import type { PackageTier, UserSettings } from '@/lib/types';

type ApiKeyResponse = {
  ok: boolean;
  apiKey?: string;
  hint?: string;
  error?: string;
  message?: string;
};

export function SettingsView({
  initialSettings,
  userId,
  webhookUrl,
}: {
  initialSettings: UserSettings | null;
  userId: string;
  webhookUrl: string;
}) {
  const supabase = createClient();

  const [qrisPayload, setQrisPayload] = useState(
    initialSettings?.qris_payload ?? '',
  );
  const [selectedPlan] = useState<PackageTier>(
    initialSettings?.selected_plan ?? 'starter',
  );
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(initialSettings?.qris_image_url ?? '');
  const [generatedQr, setGeneratedQr] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [apiKeyHint, setApiKeyHint] = useState(
    initialSettings?.webhook_secret_hint ?? 'Belum dibuat',
  );
  const [loading, setLoading] = useState(false);
  const [keyLoading, setKeyLoading] = useState(false);

  /**
   * QRIS key sekarang stabil berdasarkan user_id,
   * bukan berdasarkan payload QRIS.
   * Ini penting supaya qris_key tidak berubah saat user update string QRIS.
   */
  const qrisKey = useMemo(() => {
    return initialSettings?.qris_key || createQrisKey(userId);
  }, [initialSettings?.qris_key, userId]);

  const validation = useMemo(
    () => validateQrisPayload(qrisPayload),
    [qrisPayload],
  );

  const activeBenefits = useMemo(
    () => getPlanBenefits(selectedPlan),
    [selectedPlan],
  );

  useEffect(() => {
    let active = true;

    async function buildQrImage() {
      if (!validation.ok) {
        setGeneratedQr('');
        return;
      }

      try {
        const QRCode = await import('qrcode');

        const dataUrl = await QRCode.toDataURL(validation.value, {
          width: 720,
          margin: 2,
          errorCorrectionLevel: 'M',
          color: {
            dark: '#000000',
            light: '#FFFFFF',
          },
        });

        if (active) {
          setGeneratedQr(dataUrl);
        }
      } catch {
        if (active) {
          setGeneratedQr('');
        }
      }
    }

    void buildQrImage();

    return () => {
      active = false;
    };
  }, [validation]);

  async function handleFileChange(nextFile: File | null) {
    setFile(nextFile);

    if (!nextFile) return;

    if (!nextFile.type.startsWith('image/')) {
      toast.error('File QRIS harus berupa gambar PNG/JPG/WebP.');
      return;
    }

    setPreview(URL.createObjectURL(nextFile));
  }

  async function saveSettings() {
    setLoading(true);

    try {
      const checked = validateQrisPayload(qrisPayload);

      if (!checked.ok) {
        throw new Error(checked.message);
      }

      let qrisImageUrl = initialSettings?.qris_image_url ?? null;

      if (file) {
        const ext = file.name.split('.').pop() ?? 'png';
        const path = `${userId}/qris-${Date.now()}.${ext}`;

        const { error: uploadError } = await supabase.storage
          .from('qris-assets')
          .upload(path, file, {
            upsert: true,
          });

        if (uploadError) {
          throw uploadError;
        }

        const { data } = supabase.storage
          .from('qris-assets')
          .getPublicUrl(path);

        qrisImageUrl = data.publicUrl;
      }

      const { error } = await supabase.from('user_settings').upsert({
        user_id: userId,
        qris_payload: checked.value,
        qris_image_url: qrisImageUrl,
        qris_key: qrisKey,
        selected_plan: selectedPlan,
        updated_at: new Date().toISOString(),
      });

      if (error) {
        throw error;
      }

      toast.success('Settings QRIS berhasil disimpan.');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Gagal menyimpan settings.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function generateApiKey() {
    setKeyLoading(true);

    try {
      const response = await fetch('/api/settings/api-key', {
        method: 'POST',
      });

      const json = (await response.json()) as ApiKeyResponse;

      if (!response.ok || !json.ok || !json.apiKey) {
        throw new Error(json.error ?? 'Gagal membuat API key.');
      }

      setApiKey(json.apiKey);
      setApiKeyHint(json.hint ?? 'Sudah dibuat');

      await navigator.clipboard.writeText(json.apiKey);

      toast.success(
        'API key baru dibuat dan disalin. Simpan sekarang karena hanya tampil sekali.',
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Gagal membuat API key.',
      );
    } finally {
      setKeyLoading(false);
    }
  }

  async function copyWebhook() {
    await navigator.clipboard.writeText(webhookUrl);
    toast.success('Webhook URL disalin.');
  }

  async function copyQrisPayload() {
    if (!validation.ok) {
      toast.error('String QRIS belum valid.');
      return;
    }

    await navigator.clipboard.writeText(validation.value);
    toast.success('String QRIS disalin.');
  }

  async function copyQrisKey() {
    await navigator.clipboard.writeText(qrisKey);
    toast.success('QRIS Key disalin.');
  }

  async function copyWebhookExample() {
    const example = `POST ${webhookUrl}

Headers:
Content-Type: application/json
x-kograpay-api-key: ${apiKey || 'kgp_live_API_KEY_KAMU'}

Body:
{
  "qris_key": "${qrisKey}",
  "title": "DANA",
  "body": "Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA."
}`;

    await navigator.clipboard.writeText(example);
    toast.success('Contoh webhook disalin.');
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{
          opacity: 0,
          y: 12,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.3em] text-white/40">
              Settings
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight">
              QRIS, API Key & Webhook
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-white/55">
              Flow baru tidak membutuhkan user_id. User dikenali dari API key,
              sedangkan QRIS tujuan dikenali dari QRIS key.
            </p>
          </div>

          <button
            onClick={saveSettings}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-black disabled:opacity-50"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Simpan Settings
          </button>
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="space-y-6 rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center gap-3">
            <QrCode className="h-5 w-5" />
            <h2 className="text-xl font-black">Data QRIS</h2>
          </div>

          <div className="rounded-2xl border border-white/10 bg-black p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <p className="text-xs uppercase tracking-[0.2em] text-white/35">
                QRIS Key
              </p>

              <button
                onClick={copyQrisKey}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs font-bold hover:bg-white hover:text-black"
              >
                <Copy className="h-3.5 w-3.5" />
                Salin
              </button>
            </div>

            <code className="block break-all text-sm text-white">
              {qrisKey}
            </code>

            <p className="mt-3 text-xs leading-5 text-white/45">
              Masukkan QRIS key ini di body webhook. User lain akan memiliki
              QRIS key berbeda.
            </p>
          </div>

          <label className="block">
            <span className="mb-2 block text-sm text-white/60">
              String QRIS EMV
            </span>

            <textarea
              value={qrisPayload}
              onChange={(event) => setQrisPayload(event.target.value)}
              rows={8}
              placeholder="Tempel string QRIS dari DANA, GoPay, ShopeePay, OVO, BCA, Mandiri, BRI, BNI, atau QRIS Indonesia lain..."
              className="w-full rounded-3xl border border-white/10 bg-black p-4 font-mono text-sm text-white outline-none focus:border-white"
            />
          </label>

          <div
            className={`rounded-2xl border p-4 text-sm ${
              validation.ok
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-white/10 bg-white/[0.03] text-white/55'
            }`}
          >
            {validation.ok
              ? `QRIS valid: ${maskQrisPayload(validation.value)} • Provider: ${validation.providerHint}`
              : validation.message}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <button
              onClick={copyQrisPayload}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-bold hover:bg-white hover:text-black"
            >
              <Copy className="h-4 w-4" />
              Salin String QRIS
            </button>

            <a
              href={generatedQr || '#'}
              download={`${qrisKey}.png`}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-bold hover:bg-white hover:text-black"
            >
              <QrCode className="h-4 w-4" />
              Download QR Generated
            </a>
          </div>

          <label className="grid cursor-pointer place-items-center rounded-3xl border border-dashed border-white/20 bg-black p-8 text-center transition hover:border-white/60">
            <ImageUp className="mb-3 h-8 w-8" />
            <span className="font-bold">
              Upload gambar QRIS statis opsional
            </span>
            <span className="mt-1 text-xs text-white/45">
              Kalau string QRIS sudah diisi, sistem tetap bisa menampilkan QR
              generated otomatis.
            </span>

            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) =>
                handleFileChange(event.target.files?.[0] ?? null)
              }
            />
          </label>
        </section>

        <aside className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
            <h3 className="mb-4 text-lg font-black">
              Preview QRIS Generated
            </h3>

            <div className="grid aspect-square place-items-center rounded-3xl bg-white p-4 text-black">
              {generatedQr ? (
                <img
                  src={generatedQr}
                  alt="QRIS generated dari string"
                  className="max-h-full max-w-full rounded-2xl object-contain"
                />
              ) : preview ? (
                <img
                  src={preview}
                  alt="Preview QRIS upload"
                  className="max-h-full max-w-full rounded-2xl object-contain"
                />
              ) : (
                <QrCode className="h-24 w-24 opacity-30" />
              )}
            </div>

            <p className="mt-3 break-all rounded-2xl bg-black p-3 text-xs text-white/50">
              {qrisKey}
            </p>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-3">
              <KeyRound className="h-5 w-5" />
              <h3 className="text-lg font-black">API Key Webhook</h3>
            </div>

            <p className="mt-2 text-sm text-white/50">
              Pakai header <code>x-kograpay-api-key</code>. Jangan dibagikan ke
              user lain.
            </p>

            <div className="mt-4 rounded-2xl bg-black p-4 text-xs text-white/70">
              Hint: {apiKeyHint}
            </div>

            {apiKey ? (
              <code className="mt-3 block break-all rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-xs text-amber-100">
                {apiKey}
              </code>
            ) : null}

            <button
              onClick={generateApiKey}
              disabled={keyLoading}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black disabled:opacity-50"
            >
              {keyLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCcw className="h-4 w-4" />
              )}
              Generate / Rotate API Key
            </button>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center gap-3">
              <KeyRound className="h-5 w-5" />
              <h3 className="text-lg font-black">Webhook URL</h3>
            </div>

            <code className="mt-4 block break-all rounded-2xl bg-black p-4 text-xs text-white/70">
              {webhookUrl}
            </code>

            <button
              onClick={copyWebhook}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-bold hover:bg-white hover:text-black"
            >
              <Copy className="h-4 w-4" />
              Salin URL
            </button>
          </div>
        </aside>
      </div>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-xl font-black">Contoh Webhook Baru</h2>

        <p className="mt-2 text-sm text-white/55">
          Untuk Postman atau Notification Forwarder, jangan kirim user_id lagi.
          Gunakan API key di header dan QRIS key di body.
        </p>

        <pre className="mt-4 overflow-x-auto rounded-3xl bg-black p-5 text-xs leading-6 text-white/70">
          <code>{`POST ${webhookUrl}

Headers:
Content-Type: application/json
x-kograpay-api-key: ${apiKey || 'kgp_live_API_KEY_KAMU'}

Body:
{
  "qris_key": "${qrisKey}",
  "title": "DANA",
  "body": "Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA."
}`}</code>
        </pre>

        <button
          onClick={copyWebhookExample}
          className="mt-4 inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 px-4 py-3 text-sm font-bold hover:bg-white hover:text-black"
        >
          <Copy className="h-4 w-4" />
          Salin Contoh Webhook
        </button>
      </section>

      <section className="rounded-[2rem] border border-white/10 bg-white/[0.03] p-6">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-xl font-black">Paket Aktif</h2>
          </div>

          <Link
            href="/packages"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-3 text-sm font-bold text-black"
          >
            Upgrade / Subscribe
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
          <div className="rounded-3xl border border-white bg-white p-5 text-black">
            <div className="flex items-center justify-between">
              <h3 className="font-black">{activeBenefits.plan.name}</h3>
              <Check className="h-5 w-5" />
            </div>

            <p className="mt-3 text-2xl font-black">
              {formatRupiah(activeBenefits.plan.price_monthly)}
            </p>

            <p className="mt-1 text-xs opacity-60">
              {activeBenefits.transactionLimit.toLocaleString('id-ID')}{' '}
              transaksi/bulan
            </p>

            <p className="mt-1 text-xs opacity-60">
              {activeBenefits.webhookLimitPerMinute.toLocaleString('id-ID')}{' '}
              webhook/menit
            </p>
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <Benefit
              label="Device listener"
              value={String(activeBenefits.deviceLimit)}
            />
            <Benefit label="Retensi data" value={activeBenefits.retention} />
            <Benefit
              label="Export CSV"
              value={activeBenefits.canExportCsv ? 'Aktif' : 'Upgrade ke Growth'}
            />
            <Benefit
              label="Audit log"
              value={activeBenefits.hasAuditLog ? 'Aktif' : 'Upgrade ke Scale'}
            />
          </div>
        </div>

        <p className="mt-4 text-xs text-white/45">
          Paket dikendalikan oleh admin setelah pembayaran diverifikasi. User
          tidak bisa menaikkan paket manual dari settings.
        </p>
      </section>
    </div>
  );
}

function Benefit({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/10 bg-black p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-white/35">
        {label}
      </p>
      <p className="mt-2 text-sm font-bold text-white">{value}</p>
    </div>
  );
}