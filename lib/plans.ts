import type { PackageTier, Plan } from './types';

export const ADMIN_WA_NUMBER = '6288991114939';

export const PLAN_ORDER: PackageTier[] = ['starter', 'growth', 'scale', 'enterprise'];

export const PLAN_CATALOG: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    price_monthly: 49000,
    transaction_limit: 500,
    webhook_limit_per_minute: 30,
    is_active: true,
    features: [
      '1 QRIS statis',
      'Webhook dasar',
      'Realtime dashboard',
      'Riwayat transaksi 30 hari',
      '1 device notification listener',
      'Support komunitas',
    ],
  },
  {
    id: 'growth',
    name: 'Growth',
    price_monthly: 149000,
    transaction_limit: 5000,
    webhook_limit_per_minute: 120,
    is_active: true,
    features: [
      '3 QRIS usaha',
      'Smart parser multi-provider',
      'Export CSV',
      'Notifikasi sukses realtime',
      '3 device notification listener',
      'Webhook event log 90 hari',
    ],
  },
  {
    id: 'scale',
    name: 'Scale',
    price_monthly: 399000,
    transaction_limit: 25000,
    webhook_limit_per_minute: 300,
    is_active: true,
    features: [
      'Cabang tak terbatas',
      'Admin audit log',
      'Prioritas parser',
      'SLA monitoring',
      '10 device notification listener',
      'Prioritas support WhatsApp',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price_monthly: 0,
    transaction_limit: 999999999,
    webhook_limit_per_minute: 1000,
    is_active: true,
    features: [
      'Custom onboarding',
      'Dedicated secret rotation',
      'Custom retention',
      'Support integrasi',
      'Unlimited device listener',
      'Kontrak dan SLA custom',
    ],
  },
];

export function formatRupiah(value: number) {
  if (value === 0) return 'Custom';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

export function findPlan(id?: string | null) {
  return PLAN_CATALOG.find((plan) => plan.id === id) ?? PLAN_CATALOG[0];
}

export function getPlanBenefits(planId?: string | null) {
  const plan = findPlan(planId);
  const deviceLimitMap: Record<PackageTier, number | 'unlimited'> = {
    starter: 1,
    growth: 3,
    scale: 10,
    enterprise: 'unlimited',
  };
  const retentionMap: Record<PackageTier, string> = {
    starter: '30 hari',
    growth: '90 hari',
    scale: '1 tahun',
    enterprise: 'Custom',
  };
  return {
    plan,
    deviceLimit: deviceLimitMap[plan.id],
    transactionLimit: plan.transaction_limit,
    webhookLimitPerMinute: plan.webhook_limit_per_minute,
    retention: retentionMap[plan.id],
    canExportCsv: ['growth', 'scale', 'enterprise'].includes(plan.id),
    hasAuditLog: ['scale', 'enterprise'].includes(plan.id),
    hasPrioritySupport: ['scale', 'enterprise'].includes(plan.id),
  };
}

export function buildWhatsAppCheckoutUrl(params: {
  planId: PackageTier;
  userEmail?: string | null;
  businessName?: string | null;
}) {
  const plan = findPlan(params.planId);
  const price = formatRupiah(plan.price_monthly);
  const features = plan.features.map((feature) => `- ${feature}`).join('\n');
  const message = [
    'Halo Admin KOGRAPAY, saya ingin berlangganan paket berikut:',
    '',
    `Paket: ${plan.name}`,
    `Harga: ${price}${plan.price_monthly === 0 ? ' / diskusi kebutuhan' : ' / bulan'}`,
    `Limit transaksi: ${plan.transaction_limit.toLocaleString('id-ID')} transaksi/bulan`,
    `Rate limit webhook: ${plan.webhook_limit_per_minute.toLocaleString('id-ID')} request/menit`,
    '',
    'Benefit:',
    features,
    '',
    `Email akun: ${params.userEmail ?? '-'}`,
    `Nama usaha: ${params.businessName ?? '-'}`,
    '',
    'Mohon kirimkan detail pembayaran dan aktivasi paketnya. Terima kasih.',
  ].join('\n');

  return `https://wa.me/${ADMIN_WA_NUMBER}?text=${encodeURIComponent(message)}`;
}
