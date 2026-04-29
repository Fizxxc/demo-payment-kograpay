# KOGRAPAY - Automated QRIS Bridge System

**Copyright © 2026 KOGRAPAY Project. All rights reserved.**

KOGRAPAY adalah platform SaaS yang dikembangkan khusus untuk menjembatani QRIS statis pribadi dengan otomatisasi ala payment gateway profesional. Sistem menangkap notifikasi dari Android/iOS Notification Listener, mengirimkannya ke webhook KOGRAPAY, lalu dashboard memantau transaksi secara realtime dengan laporan mendetail.

Proyek ini adalah hasil pengembangan oleh tim KOGRAPAY dan didistribusikan sebagai referensi open source untuk komunitas developer Indonesia yang ingin memahami implementasi payment gateway modern.

## Fitur utama

- Next.js 14 App Router + TypeScript strict mode
- Supabase Auth, PostgreSQL, Realtime, Storage, RLS ketat
- Login/Register, middleware protected route, WebAuthn biometric helper
- Dashboard realtime dengan toast + sound effect ding
- Admin panel untuk melihat user, transaksi, webhook event
- Profile bisnis user
- Settings QRIS: upload gambar QRIS statis, input string QRIS EMV, pilih package
- Package/plan flow: Starter, Growth, Scale, Enterprise
- PWA: manifest, service worker, prompt iOS Safari / Android Chrome
- Webhook `/api/webhook/v1` dengan parser DANA, ShopeePay, GoPay, BCA, Mandiri, BRI, BNI, OVO
- Dokumentasi `/docs`

## Instalasi

```bash
cp .env.example .env.local
npm install
npm run dev
```

## Supabase

1. Buat project Supabase.
2. Jalankan `supabase/schema.sql` di SQL Editor.
3. Aktifkan Auth Email.
4. Pastikan bucket `qris-assets` sudah dibuat oleh SQL.
5. Isi env:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=http://localhost:3000
WEBHOOK_SHARED_SECRET=kgp_live_random_64_hex
```

## Webhook Header

Notification Forwarder wajib mengirim header:

```http
x-kograpay-secret: WEBHOOK_SHARED_SECRET_YANG_SAMA
```

Body contoh:

```json
{
  "user_id": "uuid-user-supabase",
  "app_name": "DANA",
  "package_name": "id.dana",
  "title": "Uang masuk",
  "body": "Berhasil menerima Rp125.000 dari BUDI SANTOSO",
  "device_id": "android-cashier-01"
}
```

## Flow user friendly

1. Register/Login.
2. Buka Profile, isi identitas bisnis.
3. Buka Settings, upload gambar QRIS dan masukkan string QRIS EMV.
4. Pilih package sesuai volume.
5. Salin Webhook URL.
6. Pasang Notification Forwarder di HP kasir.
7. Tambahkan webhook URL dan header secret.
8. Transaksi masuk akan tampil realtime.

## Catatan production

- Jangan commit `.env.local`.
- Gunakan secret acak minimal 32 bytes.
- Rotate secret secara berkala.
- Jadikan user pertama sebagai admin dengan SQL:

```sql
update public.profiles set role = 'admin' where email = 'email-admin@example.com';
```

## Update Checkout Paket via WhatsApp

Versi ini menambahkan flow pembelian paket:

1. User membuka `/packages`.
2. User memilih paket Starter, Growth, Scale, atau Enterprise.
3. User diarahkan ke `/packages/[planId]` untuk melihat detail produk, harga, limit transaksi, rate limit webhook, retensi, dan benefit.
4. Tombol **Lanjut Pembayaran ke WA Admin** membuka WhatsApp admin `6288991114939` dengan template pesan otomatis berisi detail paket, harga, email akun, dan nama usaha.
5. Paket aktif tetap dikontrol dari database/admin sehingga user tidak bisa menaikkan paket sendiri dari halaman Settings.

## Update Validasi QRIS

Validasi QRIS sekarang mendukung payload EMV alfanumerik seperti `ID.DANA.WWW`, `ID.CO.QRIS.WWW`, nama merchant, dan kota. Validasi minimal:

- Diawali `000201`
- Memiliki tag negara `5802ID`
- Berakhir dengan CRC `6304xxxx`
- Menggunakan karakter printable yang aman untuk payload EMV

## Keamanan Menu Admin

Menu `/admin` hanya muncul di sidebar ketika `profiles.role = 'admin'`. Route `/admin` juga tetap diproteksi server-side; user biasa akan diarahkan ke `/dashboard`.

## Update v4

Fitur tambahan:

- API key per user untuk webhook, memakai header `x-kograpay-api-key`.
- Tombol Generate / Rotate API Key di Settings.
- QRIS string otomatis digenerate menjadi gambar QR di browser.
- QRIS Key otomatis dari payload untuk identifikasi QRIS.
- Admin dashboard bisa mengubah paket dan status subscription user.
- Webhook rate limit mengikuti benefit paket aktif user.

Jalankan migration tambahan:

```sql
-- supabase/migrations/20260428_kograpay_v4_api_key_qris_package_control.sql
```

Header webhook yang disarankan:

```http
x-kograpay-api-key: kgp_live_xxxxxxxxx
```

`WEBHOOK_SHARED_SECRET` masih didukung sebagai fallback development, tetapi production sebaiknya memakai API key per user.

---

## 📋 Lisensi & Persyaratan Penggunaan

### Lisensi Khusus - KOGRAPAY Proprietary + Open Source Developer Reference

Kode ini didistribusikan di bawah **KOGRAPAY Custom Developer License**. Anda bebas menggunakan, mempelajari, dan memodifikasi kode ini untuk **tujuan pembelajaran dan pengembangan pribadi**, namun dengan ketentuan berikut:

### ✅ Yang Boleh Anda Lakukan

- ✓ Mempelajari arsitektur dan implementasi kode
- ✓ Memodifikasi untuk kebutuhan internal/pengembangan lokal
- ✓ Menggunakan sebagai referensi untuk proyek pribadi
- ✓ Berkontribusi perbaikan bug (fork + pull request)

### ❌ Yang Tidak Boleh Anda Lakukan

- ✗ Mendistribusikan ulang kode tanpa izin tertulis dari admin
- ✗ Mengkomersialkan atau menjual layanan berdasarkan kode ini tanpa izin
- ✗ Menghapus atau mengubah header copyright
- ✗ Menggunakan brand/logo KOGRAPAY tanpa izin
- ✗ Mengklaim sebagai karya Anda sendiri

### 🔐 Untuk Penggunaan Komersial atau Distribusi

Jika Anda ingin:
- Menggunakan kode ini untuk proyek komersial
- Mendistribusikan ke lingkungan production
- Memodifikasi untuk keperluan bisnis
- Membuat derivasi produk

**Anda WAJIB meminta izin kepada admin KOGRAPAY terlebih dahulu:**

📱 **WhatsApp**: [+62 889 9111 4939](https://wa.me/6288991114939)  
💬 **Telegram**: [@FizzxDevvl](https://t.me/FizzxDevvl)  
📧 **Email**: [fizzx404@gmail.com](mailto:fizzx404@gmail.com)

Lampirkan deskripsi singkat tentang penggunaan Anda dan pihak admin akan memberikan keputusan dalam waktu 1-3 hari kerja.

### 📄 Lihat [LICENSE.md](./LICENSE.md) untuk detail lengkap
