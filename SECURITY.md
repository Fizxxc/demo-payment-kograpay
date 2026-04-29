# Security Policy

## Reporting Security Vulnerabilities

Keamanan adalah prioritas utama kami. Jika Anda menemukan vulnerability atau security issue, **JANGAN** buat public issue di GitHub.

Sebaliknya, please report ke:

### 📧 Email (Recommended)
**fizzx404@gmail.com**

Subject line: `[SECURITY] Vulnerability Report`

### 💬 Direct Contact
- **Telegram**: @FizzxDevvl (private message)
- **WhatsApp**: +62 889 9111 4939 (untuk urgent cases)

---

## Informasi untuk Security Report

Saat melaporkan, silakan include:

1. **Type**: Jenis vulnerability (XSS, CSRF, SQL Injection, Authentication, dll)
2. **Severity**: Low, Medium, High, atau Critical
3. **Location**: File path dan line number jika applicable
4. **Description**: Deskripsi detail tentang vulnerability
5. **Proof of Concept (PoC)**: Langkah reproduksi atau minimal example
6. **Impact**: Apa yang bisa diexploit atau potential damage
7. **Suggested Fix** (optional): Jika Anda punya solusi

---

## Expected Timeline

- **Acknowledgment**: Dalam 24 jam
- **Initial Assessment**: Dalam 3-5 hari kerja
- **Fix Development**: Tergantung severity (1-14 hari)
- **Public Disclosure**: Setelah fix di-release (30-60 hari setelah fix)

---

## Supported Versions

### Security Updates Diberikan Untuk:

- ✅ Latest version (v1.0.x)
- ⚠️ Previous minor versions: Hanya untuk critical vulnerabilities
- ❌ Older versions: Tidak mendapat update (upgrade direkomendasikan)

### Current Version Support:
- **v1.0.x**: Full support (Until April 2027)

---

## Best Practices

### Untuk Developer

- Keep dependencies updated (`npm audit`, `npm update`)
- Review `.env` secrets - jangan commit ke repository
- Validate user input sebelum database query
- Use HTTPS in production
- Enable CSP (Content Security Policy) headers
- Keep authentication strong (WebAuthn, MFA jika possible)

### Untuk Deployer

- Jangan expose `.env.local` ke public
- Use strong webhook secret (min 32 bytes)
- Rotate secrets secara berkala
- Monitor webhook logs untuk anomali
- Keep Next.js dan dependencies updated
- Enable database encryption di Supabase
- Implement rate limiting di reverse proxy
- Use Web Application Firewall (WAF) jika possible

---

## Known Vulnerabilities

Saat ini tidak ada known public vulnerabilities. Lihat [Changelog](./CHANGELOG.md) untuk security-related updates.

---

## Security Considerations

### Authentication & Authorization
- Login/Register menggunakan Supabase Auth (Enterprise-grade)
- WebAuthn support untuk biometric authentication
- Middleware protect routes server-side
- Admin role-based access control (RBAC)

### Data Protection
- Database encryption di Supabase
- Row-Level Security (RLS) pada queries
- QRIS assets stored secara secure di Storage bucket
- Webhook secret validation mandatory

### API Security
- HMAC-SHA256 signature untuk webhook verification
- API key per user untuk production webhook calls
- Rate limiting berdasarkan subscription plan
- CORS properly configured

---

## Disclaimer

Meskipun kami berusaha maintain high security standards, tidak ada system yang 100% aman. **You use this at your own risk.**

---

**Last Updated**: April 29, 2026  
**Maintained By**: KOGRAPH TEAM
