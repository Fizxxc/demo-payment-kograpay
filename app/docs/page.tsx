// app/docs/page.tsx

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  CheckCircle2,
  Code2,
  CreditCard,
  FileJson,
  KeyRound,
  Lock,
  MessageCircle,
  PackageCheck,
  QrCode,
  RefreshCw,
  Server,
  ShieldCheck,
  Smartphone,
  Webhook,
  Zap,
} from "lucide-react";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://your-domain.com";
const webhookUrl = `${appUrl}/api/webhook/v1`;

const sections = [
  { id: "overview", title: "Overview" },
  { id: "developer-flow", title: "Developer Flow" },
  { id: "quick-start", title: "Quick Start" },
  { id: "api-key", title: "API Key" },
  { id: "qris", title: "QRIS Setup" },
  { id: "packages", title: "Packages" },
  { id: "webhook", title: "Webhook API" },
  { id: "notification-forwarder", title: "Notification Forwarder" },
  { id: "json-format", title: "JSON Payload" },
  { id: "parser", title: "Smart Parser" },
  { id: "realtime", title: "Realtime Events" },
  { id: "security", title: "Security" },
  { id: "troubleshooting", title: "Troubleshooting" },
];

const providerExamples = [
  {
    provider: "DANA",
    example:
      "Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA.",
  },
  {
    provider: "GoPay",
    example: "Pembayaran masuk Rp50.000 dari BUDI melalui GoPay berhasil.",
  },
  {
    provider: "ShopeePay",
    example: "Anda menerima pembayaran Rp35.000 dari RANI di ShopeePay.",
  },
  {
    provider: "BCA",
    example:
      "Dana masuk Rp100.000 dari PT CONTOH SENTOSA ke rekening BCA Anda.",
  },
  {
    provider: "Mandiri",
    example: "Transfer masuk sebesar Rp75.000 dari SITI melalui Mandiri.",
  },
];

const packageRows = [
  {
    name: "Starter",
    price: "Rp49.000 / bulan",
    benefit: "1 QRIS statis, webhook dasar, realtime dashboard.",
    limit: "500 transaksi / bulan",
  },
  {
    name: "Growth",
    price: "Rp149.000 / bulan",
    benefit: "Smart parser multi-provider, export CSV, notifikasi realtime.",
    limit: "5.000 transaksi / bulan",
  },
  {
    name: "Scale",
    price: "Rp399.000 / bulan",
    benefit: "Cabang lebih banyak, audit log internal, parser prioritas.",
    limit: "25.000 transaksi / bulan",
  },
  {
    name: "Enterprise",
    price: "Custom",
    benefit: "Onboarding khusus, retention custom, support integrasi.",
    limit: "Custom",
  },
];

function CodeBlock({ children }: { children: string }) {
  return (
    <pre className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-black p-5 text-sm leading-relaxed text-white shadow-2xl">
      <code>{children}</code>
    </pre>
  );
}

function StepCard({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-black text-white">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-black">{title}</h3>
      <div className="mt-3 text-sm leading-7 text-neutral-700">{children}</div>
    </div>
  );
}

function SectionTitle({
  id,
  eyebrow,
  title,
  description,
}: {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div id={id} className="scroll-mt-28">
      <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-neutral-500">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-black md:text-4xl">
        {title}
      </h2>
      <p className="mt-4 max-w-3xl text-base leading-8 text-neutral-700">
        {description}
      </p>
    </div>
  );
}

export default function DocsPage() {
  const whatsappText = encodeURIComponent(
    "Halo KOGRAPAY, saya ingin membeli paket Growth Rp149.000/bulan. Mohon kirimkan instruksi pembayaran.",
  );

  return (
    <main className="min-h-screen bg-white text-black">
      <section className="relative overflow-hidden border-b border-black/10 bg-black text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.12),transparent_30%)]" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-6 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 text-sm text-white/80">
              <ShieldCheck className="h-4 w-4" />
              KOGRAPAY Developer Documentation
            </div>

            <h1 className="max-w-4xl text-4xl font-black tracking-tight md:text-6xl">
              Dokumentasi Integrasi KOGRAPAY
            </h1>

            <p className="mt-6 max-w-3xl text-lg leading-8 text-white/70">
              Panduan untuk developer, merchant, dan tim integrasi dalam
              menghubungkan QRIS statis ke sistem webhook otomatis berbasis
              notifikasi HP.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/register"
                className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-bold text-black transition hover:scale-[1.02]"
              >
                Mulai Integrasi
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>

              <Link
                href="/packages"
                className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10"
              >
                Lihat Paket
              </Link>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-black">
                <Webhook className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">Webhook Endpoint</p>
                <p className="text-sm text-white/50">Production URL</p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black p-4 font-mono text-sm text-white/80">
              {webhookUrl}
            </div>

            <div className="mt-5 grid gap-3 text-sm text-white/70">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white" />
                API Key unik per user
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white" />
                QRIS string menjadi QR Code
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white" />
                Realtime transaction event
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-white" />
                Smart parser multi-provider
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 lg:grid-cols-[260px_1fr] lg:px-8">
        <aside className="hidden lg:block">
          <div className="sticky top-8 rounded-3xl border border-black/10 bg-white p-5 shadow-sm">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-neutral-500">
              Navigasi Docs
            </p>

            <nav className="space-y-1">
              {sections.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className="block rounded-xl px-3 py-2 text-sm text-neutral-700 transition hover:bg-black hover:text-white"
                >
                  {item.title}
                </a>
              ))}
            </nav>
          </div>
        </aside>

        <article className="space-y-20">
          <section className="space-y-8">
            <SectionTitle
              id="overview"
              eyebrow="01 / Overview"
              title="Apa itu KOGRAPAY?"
              description="KOGRAPAY adalah bridge system untuk QRIS statis. Merchant tetap memakai QRIS miliknya sendiri, tetapi sistem dapat membaca pembayaran secara otomatis melalui notifikasi HP dan mencatat transaksi ke dashboard secara realtime."
            />

            <div className="grid gap-5 md:grid-cols-3">
              <StepCard icon={<QrCode className="h-5 w-5" />} title="Static QRIS">
                Merchant memasukkan string QRIS EMV atau upload gambar QRIS.
                Sistem dapat menampilkan QR Code dari string QRIS secara
                otomatis.
              </StepCard>

              <StepCard icon={<Bell className="h-5 w-5" />} title="Notification Bridge">
                HP operasional membaca notifikasi pembayaran dari aplikasi
                wallet atau bank, lalu meneruskannya ke webhook KOGRAPAY.
              </StepCard>

              <StepCard icon={<Zap className="h-5 w-5" />} title="Realtime Dashboard">
                Transaksi yang berhasil diparse akan muncul secara realtime,
                lengkap dengan nominal, provider, sender, status, dan raw event.
              </StepCard>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="developer-flow"
              eyebrow="02 / Developer Flow"
              title="Flow Integrasi untuk Developer"
              description="Bagian ini menjelaskan alur teknis dari sisi developer agar mudah memahami bagaimana data bergerak dari pembayaran QRIS sampai menjadi transaksi di dashboard."
            />

            <div className="rounded-3xl border border-black/10 bg-neutral-50 p-6">
              <h3 className="flex items-center gap-2 text-xl font-bold">
                <Code2 className="h-5 w-5" />
                High-Level Flow
              </h3>

              <CodeBlock>{`1. Merchant login ke KOGRAPAY
2. Merchant membuat atau rotate API Key
3. Merchant memasukkan QRIS string / upload QRIS image
4. Sistem menampilkan QRIS sebagai QR Code
5. Pembeli scan QRIS dan melakukan pembayaran
6. Aplikasi pembayaran mengirim notifikasi ke HP merchant
7. Notification Forwarder membaca notifikasi
8. Forwarder mengirim POST request ke /api/webhook/v1
9. Webhook memvalidasi x-kograpay-api-key
10. Webhook menjalankan smart parser:
    - provider
    - amount
    - sender_name
    - status
11. Webhook menyimpan transaksi ke Supabase
12. Dashboard menerima event via Supabase Realtime
13. User melihat transaksi sukses tanpa refresh halaman`}</CodeBlock>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <StepCard icon={<KeyRound className="h-5 w-5" />} title="Identity Layer">
                Setiap request webhook wajib membawa API Key. API Key
                menentukan transaksi masuk ke akun user yang benar.
              </StepCard>

              <StepCard icon={<FileJson className="h-5 w-5" />} title="Parser Layer">
                Payload notifikasi tidak harus sama persis. Parser mengambil
                nominal, nama pengirim, provider, dan status dari teks
                notifikasi.
              </StepCard>

              <StepCard icon={<Server className="h-5 w-5" />} title="Persistence Layer">
                Data transaksi, raw notification, webhook event, dan status
                disimpan ke Supabase PostgreSQL.
              </StepCard>

              <StepCard icon={<Zap className="h-5 w-5" />} title="Realtime Layer">
                Client dashboard subscribe ke perubahan tabel transaksi melalui
                Supabase Realtime.
              </StepCard>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="quick-start"
              eyebrow="03 / Quick Start"
              title="Setup Cepat"
              description="Langkah minimum untuk membuat QRIS statis merchant dapat terhubung ke dashboard transaksi otomatis."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <StepCard icon={<KeyRound className="h-5 w-5" />} title="1. Register Akun">
                Buat akun menggunakan email aktif. Setelah login, sistem akan
                menyiapkan profile, settings, dan paket awal.
              </StepCard>

              <StepCard icon={<PackageCheck className="h-5 w-5" />} title="2. Pilih Paket">
                Buka halaman Packages, pilih paket, lalu lakukan konfirmasi
                pembelian melalui WhatsApp.
              </StepCard>

              <StepCard icon={<QrCode className="h-5 w-5" />} title="3. Setup QRIS">
                Masukkan string QRIS EMV atau upload gambar QRIS dari merchant.
                Jika string valid, QR akan tampil otomatis.
              </StepCard>

              <StepCard icon={<Smartphone className="h-5 w-5" />} title="4. Hubungkan HP">
                Pasang Notification Forwarder pada HP yang menerima notifikasi
                pembayaran, lalu arahkan POST request ke webhook.
              </StepCard>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="api-key"
              eyebrow="04 / API Key"
              title="API Key"
              description="API Key adalah identitas teknis untuk memastikan request webhook masuk ke akun yang benar. Tanpa API Key valid, webhook akan menolak request."
            />

            <div className="rounded-3xl border border-black/10 bg-neutral-50 p-6">
              <h3 className="flex items-center gap-2 text-xl font-bold">
                <KeyRound className="h-5 w-5" />
                Cara Pakai API Key
              </h3>

              <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-7 text-neutral-700">
                <li>Login ke dashboard.</li>
                <li>Buka menu Settings.</li>
                <li>Klik Generate API Key atau Rotate API Key.</li>
                <li>Salin API Key ke aplikasi Notification Forwarder.</li>
                <li>Kirim API Key melalui header request webhook.</li>
              </ol>

              <CodeBlock>{`POST ${webhookUrl}

                Headers:
                Content-Type: application/json
                x-kograpay-api-key: kgp_live_xxxxxxxxxxxxxxxxx

                Body:
                {
                  "qris_key": "qris_xxxxxxxxxxxxxxxx",
                  "title": "DANA",
                  "body": "Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA.",
                  "app_name": "DANA",
                  "package_name": "id.dana",
                  "device_id": "Samsung A52",
                  "received_at": "2026-04-29T10:30:00.000Z"
              }`}</CodeBlock>
            </div>

            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-amber-950">
              <div className="flex gap-3">
                <AlertTriangle className="mt-1 h-5 w-5 shrink-0" />
                <div>
                  <h3 className="font-bold">Jangan expose API Key</h3>
                  <p className="mt-2 text-sm leading-7">
                    API Key hanya boleh disimpan di aplikasi forwarder milik
                    merchant. Jangan menaruh API Key di frontend publik, GitHub,
                    screenshot, atau dokumentasi publik.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="qris"
              eyebrow="05 / QRIS"
              title="QRIS Setup"
              description="KOGRAPAY mendukung QRIS berbasis string EMV dan gambar. String EMV dapat langsung dikonversi menjadi QR Code agar tampilan pembayaran lebih rapi."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="flex items-center gap-2 text-xl font-bold">
                  <FileJson className="h-5 w-5" />
                  QRIS String
                </h3>

                <p className="mt-3 text-sm leading-7 text-neutral-700">
                  QRIS string tidak hanya berisi angka. Payload QRIS dapat
                  berisi domain, nama merchant, kota, provider, dan karakter
                  EMV lain.
                </p>

                <CodeBlock>{`Contoh QRIS string:

00020101021126570011ID.DANA.WWW011893600915385001800002098320180000303UMI51440014ID.CO.QRIS.WWW0215ID10253822589330303UMI5204549953033605802ID5912Kograph Market6011Kab. Bekasi610517520630416A5`}</CodeBlock>
              </div>

              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="flex items-center gap-2 text-xl font-bold">
                  <QrCode className="h-5 w-5" />
                  QR Generated
                </h3>

                <p className="mt-3 text-sm leading-7 text-neutral-700">
                  Setelah string QRIS disimpan, sistem dapat menampilkan QR Code
                  otomatis. QR ini bisa dipakai di payment popup, checkout page,
                  atau halaman tagihan.
                </p>

                <ul className="mt-5 space-y-3 text-sm text-neutral-700">
                  <li className="flex gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Bisa ditampilkan dari QRIS string.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Bisa menggunakan gambar QRIS upload manual.
                  </li>
                  <li className="flex gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Cocok untuk popup pembayaran atau halaman checkout.
                  </li>
                </ul>
              </div>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="packages"
              eyebrow="06 / Packages"
              title="Paket dan Benefit"
              description="Paket menentukan benefit yang diterima user, seperti limit transaksi, batas webhook per menit, fitur realtime, dan fitur operasional lainnya."
            />

            <div className="overflow-hidden rounded-3xl border border-black/10">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-black text-white">
                  <tr>
                    <th className="px-5 py-4">Paket</th>
                    <th className="px-5 py-4">Harga</th>
                    <th className="px-5 py-4">Limit</th>
                    <th className="px-5 py-4">Benefit</th>
                  </tr>
                </thead>
                <tbody>
                  {packageRows.map((row) => (
                    <tr key={row.name} className="border-t border-black/10">
                      <td className="px-5 py-4 font-bold">{row.name}</td>
                      <td className="px-5 py-4">{row.price}</td>
                      <td className="px-5 py-4">{row.limit}</td>
                      <td className="px-5 py-4 text-neutral-700">
                        {row.benefit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-3xl border border-black/10 bg-neutral-50 p-6">
              <h3 className="flex items-center gap-2 text-xl font-bold">
                <MessageCircle className="h-5 w-5" />
                Flow Pembelian
              </h3>

              <CodeBlock>{`1. User membuka halaman Packages
2. User memilih paket
3. User masuk ke halaman detail paket
4. User klik Subscribe
5. Sistem membuka WhatsApp dengan pesan pembelian otomatis
6. User melakukan pembayaran sesuai instruksi
7. Paket aktif diperbarui setelah pembayaran diverifikasi`}</CodeBlock>

              <a
                href={`https://wa.me/6288991114939?text=${whatsappText}`}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center rounded-full bg-black px-5 py-3 text-sm font-bold text-white transition hover:scale-[1.02]"
              >
                Contoh Checkout via WhatsApp
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="webhook"
              eyebrow="07 / Webhook API"
              title="Webhook API"
              description="Webhook menerima data dari notification forwarder. Endpoint memvalidasi API Key, membaca payload, menjalankan parser, lalu menyimpan hasil transaksi."
            />

            <div className="rounded-3xl border border-black/10 p-6">
              <h3 className="flex items-center gap-2 text-xl font-bold">
                <Server className="h-5 w-5" />
                Endpoint
              </h3>

                <CodeBlock>{`POST ${webhookUrl}

                Headers:
                Content-Type: application/json
                x-kograpay-api-key: kgp_live_xxxxxxxxxxxxxxxxx

                Body:
                {
                  "qris_key": "qris_xxxxxxxxxxxxxxxx",
                  "title": "DANA",
                  "body": "Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA.",
                  "app_name": "DANA",
                  "package_name": "id.dana",
                  "device_id": "Samsung A52",
                  "received_at": "2026-04-29T10:30:00.000Z"
                }`}</CodeBlock>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <StepCard icon={<Lock className="h-5 w-5" />} title="Validate">
                Sistem mengecek API Key untuk menentukan pemilik transaksi.
              </StepCard>

              <StepCard icon={<RefreshCw className="h-5 w-5" />} title="Parse">
                Sistem mengekstrak nominal, sender, provider, dan status dari
                teks notifikasi.
              </StepCard>

              <StepCard icon={<CreditCard className="h-5 w-5" />} title="Store">
                Hasil parsing disimpan sebagai transaksi dan dapat dipantau
                realtime di dashboard.
              </StepCard>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="notification-forwarder"
              eyebrow="08 / Notification Forwarder"
              title="Setup Notification Forwarder"
              description="Forwarder berjalan pada HP yang menerima notifikasi pembayaran. Tugasnya membaca notifikasi lalu meneruskannya ke webhook."
            />

            <div className="rounded-3xl border border-black/10 bg-neutral-50 p-6">
              <h3 className="flex items-center gap-2 text-xl font-bold">
                <Smartphone className="h-5 w-5" />
                Konfigurasi Umum
              </h3>

              <ol className="mt-5 list-decimal space-y-3 pl-5 text-sm leading-7 text-neutral-700">
                <li>Install aplikasi Notification Forwarder di HP Android.</li>
                <li>Aktifkan notification access.</li>
                <li>Pilih aplikasi sumber: DANA, GoPay, ShopeePay, Bank, OVO.</li>
                <li>Set method ke POST.</li>
                <li>Masukkan webhook URL.</li>
                <li>Tambahkan header x-kograpay-api-key.</li>
                <li>Gunakan body JSON sesuai format.</li>
                <li>Kirim test notification.</li>
              </ol>

              <CodeBlock>{`POST ${webhookUrl}

                    Headers:
                    Content-Type: application/json
                    x-kograpay-api-key: kgp_live_xxxxxxxxxxxxxxxxx

                    Body:
                    {
                      "qris_key": "qris_xxxxxxxxxxxxxxxx",
                      "title": "DANA",
                      "body": "Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA.",
                      "app_name": "DANA",
                      "package_name": "id.dana",
                      "device_id": "Samsung A52",
                      "received_at": "2026-04-29T10:30:00.000Z"
                    }`}</CodeBlock>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="json-format"
              eyebrow="09 / JSON Payload"
              title="Format JSON"
              description="Payload webhook fleksibel. Minimal harus membawa teks notifikasi di field message, text, atau body."
            />

            <div className="grid gap-5">
              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">Minimal Payload</h3>

                <CodeBlock>{`{
  "message": "Uang masuk Rp25.000 dari ANDI berhasil diterima."
}`}</CodeBlock>
              </div>

              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">Recommended Payload</h3>

                <CodeBlock>{`{
  "provider": "DANA",
  "title": "DANA",
  "message": "Uang masuk Rp25.000 dari ANDI berhasil diterima.",
  "packageName": "id.dana",
  "deviceName": "Samsung A52",
  "receivedAt": "2026-04-28T13:30:00.000Z",
  "raw": {
    "notificationId": "123456",
    "app": "DANA"
  }
}`}</CodeBlock>
              </div>

              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">Success Response</h3>

                <CodeBlock>{`{
  "ok": true,
  "transaction": {
    "id": "uuid",
    "amount": 25000,
    "sender_name": "ANDI",
    "provider_name": "DANA",
    "status": "success"
  }
}`}</CodeBlock>
              </div>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="parser"
              eyebrow="10 / Smart Parser"
              title="Smart Parser"
              description="Parser membaca informasi penting dari teks notifikasi. Karena format notifikasi dapat berbeda antar provider, sistem dibuat fleksibel dan berbasis pola umum."
            />

            <div className="overflow-hidden rounded-3xl border border-black/10">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-black text-white">
                  <tr>
                    <th className="px-5 py-4">Provider</th>
                    <th className="px-5 py-4">Contoh Notifikasi</th>
                  </tr>
                </thead>
                <tbody>
                  {providerExamples.map((item) => (
                    <tr key={item.provider} className="border-t border-black/10">
                      <td className="px-5 py-4 font-bold">{item.provider}</td>
                      <td className="px-5 py-4 text-neutral-700">
                        {item.example}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-3xl border border-black/10 bg-neutral-50 p-6">
              <h3 className="font-bold">Keyword Status</h3>
              <p className="mt-3 text-sm leading-7 text-neutral-700">
                Transaksi biasanya dianggap sukses jika teks notifikasi
                mengandung keyword berikut:
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {["berhasil", "masuk", "diterima", "received", "success"].map(
                  (keyword) => (
                    <span
                      key={keyword}
                      className="rounded-full bg-black px-3 py-1 text-xs font-bold text-white"
                    >
                      {keyword}
                    </span>
                  ),
                )}
              </div>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="realtime"
              eyebrow="11 / Realtime"
              title="Realtime Events"
              description="Dashboard menggunakan Supabase Realtime untuk menerima event transaksi baru tanpa perlu refresh halaman."
            />

            <div className="rounded-3xl border border-black/10 p-6">
              <h3 className="font-bold">Flow Realtime</h3>

              <CodeBlock>{`1. Webhook menerima payload
2. Parser menghasilkan data transaksi
3. Data disimpan ke tabel transactions
4. Supabase Realtime mengirim event insert/update
5. Dashboard menerima event
6. UI memperbarui list transaksi
7. Jika sukses, toast dan sound effect dapat dipicu`}</CodeBlock>
            </div>
          </section>

          <section className="space-y-8">
            <SectionTitle
              id="security"
              eyebrow="12 / Security"
              title="Security Guidelines"
              description="Bagian ini berisi praktik keamanan yang aman dibaca publik tanpa membocorkan detail internal sensitif."
            />

            <div className="grid gap-5 md:grid-cols-2">
              <StepCard icon={<ShieldCheck className="h-5 w-5" />} title="API Key Required">
                Setiap request webhook harus membawa API Key agar transaksi
                tidak masuk ke akun yang salah.
              </StepCard>

              <StepCard icon={<Lock className="h-5 w-5" />} title="Keep Secret Private">
                Jangan simpan API Key di frontend publik, repository, screenshot,
                atau file yang bisa diakses orang lain.
              </StepCard>

              <StepCard icon={<RefreshCw className="h-5 w-5" />} title="Rotate Key">
                Jika HP hilang atau API Key terlanjur tersebar, lakukan rotate
                key dari halaman Settings.
              </StepCard>

              <StepCard icon={<AlertTriangle className="h-5 w-5" />} title="Use HTTPS">
                Production wajib menggunakan HTTPS agar API Key dan payload tidak
                mudah disadap di jaringan.
              </StepCard>
            </div>
          </section>

          <section className="space-y-8 pb-20">
            <SectionTitle
              id="troubleshooting"
              eyebrow="13 / Troubleshooting"
              title="Troubleshooting"
              description="Checklist umum ketika webhook gagal, transaksi tidak muncul, QRIS tidak tampil, atau parser tidak membaca nominal."
            />

            <div className="space-y-5">
              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">
                  1. Webhook mengembalikan unauthorized
                </h3>

                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-neutral-700">
                  <li>Pastikan header x-kograpay-api-key dikirim.</li>
                  <li>Pastikan API Key tidak terpotong.</li>
                  <li>Jika sudah rotate API Key, gunakan key terbaru.</li>
                  <li>Pastikan tidak ada spasi tambahan di awal atau akhir key.</li>
                </ul>
              </div>

              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">2. Transaksi tidak muncul</h3>

                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-neutral-700">
                  <li>Pastikan HP listener aktif.</li>
                  <li>Pastikan notification access sudah diberikan.</li>
                  <li>Pastikan aplikasi pembayaran tidak dibatasi battery saver.</li>
                  <li>Pastikan endpoint webhook benar.</li>
                  <li>Pastikan payload mengandung field message atau text.</li>
                </ul>
              </div>

              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">3. Nominal tidak terbaca</h3>

                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-neutral-700">
                  <li>Pastikan teks notifikasi mengandung nominal seperti Rp25.000.</li>
                  <li>Gunakan message lengkap, bukan ringkasan yang terpotong.</li>
                  <li>Jika provider mengubah format notifikasi, parser perlu disesuaikan.</li>
                </ul>
              </div>

              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">4. QRIS string ditolak</h3>

                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-neutral-700">
                  <li>Pastikan payload diawali format EMV seperti 000201.</li>
                  <li>QRIS boleh mengandung huruf, titik, spasi, dan nama merchant.</li>
                  <li>Pastikan string tidak mengandung karakter aneh hasil copy-paste.</li>
                  <li>Pastikan payload tidak terpotong.</li>
                </ul>
              </div>

              <div className="rounded-3xl border border-black/10 p-6">
                <h3 className="font-bold">5. Realtime tidak berjalan</h3>

                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-neutral-700">
                  <li>Pastikan user sudah login.</li>
                  <li>Pastikan koneksi internet stabil.</li>
                  <li>Refresh dashboard jika channel realtime terputus.</li>
                  <li>Pastikan project Supabase mengaktifkan realtime untuk tabel transaksi.</li>
                </ul>
              </div>
            </div>

            <div className="rounded-[2rem] bg-black p-8 text-white">
              <h2 className="text-2xl font-bold">Butuh bantuan integrasi?</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">
                Hubungi KOGRAPAY untuk bantuan setup webhook, QRIS, atau
                konfigurasi notification forwarder.
              </p>

              <a
                href={`https://wa.me/6288991114939?text=${encodeURIComponent(
                  "Halo KOGRAPAY, saya butuh bantuan setup webhook dan QRIS.",
                )}`}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center rounded-full bg-white px-5 py-3 text-sm font-bold text-black transition hover:scale-[1.02]"
              >
                Hubungi via WhatsApp
                <MessageCircle className="ml-2 h-4 w-4" />
              </a>
            </div>
          </section>
        </article>
      </div>
    </main>
  );
}