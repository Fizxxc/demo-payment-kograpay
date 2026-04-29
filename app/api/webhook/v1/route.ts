import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { parseNotification } from '@/lib/notification-parser';
import { rateLimit } from '@/lib/rate-limit';
import { timingSafeEqualHash } from '@/lib/api-keys';
import { getPlanBenefits } from '@/lib/plans';
import type { NotificationPayload } from '@/lib/types';

function getClientIp(request: NextRequest) {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? request.ip ?? 'unknown';
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  try {
    const payload = (await request.json()) as NotificationPayload;
    if (!payload.user_id || !payload.title || !payload.body) {
      return NextResponse.json({ ok: false, error: 'Payload wajib memiliki user_id, title, dan body.' }, { status: 400 });
    }

    const providedApiKey = request.headers.get('x-kograpay-api-key') ?? request.headers.get('x-kograpay-secret');
    if (!providedApiKey) {
      return NextResponse.json({ ok: false, error: 'Header x-kograpay-api-key wajib diisi.' }, { status: 401 });
    }

    const supabase = createAdminClient();
    const [{ data: settings }, { data: profile }] = await Promise.all([
      supabase.from('user_settings').select('qris_payload,selected_plan').eq('user_id', payload.user_id).maybeSingle(),
      supabase.from('profiles').select('webhook_enabled,api_key_hash').eq('id', payload.user_id).maybeSingle(),
    ]);

    const globalFallbackAllowed = process.env.WEBHOOK_SHARED_SECRET && providedApiKey === process.env.WEBHOOK_SHARED_SECRET;
    const userKeyAllowed = timingSafeEqualHash(providedApiKey, profile?.api_key_hash);
    if (!userKeyAllowed && !globalFallbackAllowed) {
      return NextResponse.json({ ok: false, error: 'API key webhook tidak valid untuk user ini.' }, { status: 401 });
    }

    if (profile?.webhook_enabled === false) {
      return NextResponse.json({ ok: false, error: 'Webhook user sedang nonaktif.' }, { status: 403 });
    }

    const benefits = getPlanBenefits(settings?.selected_plan);
    const limiter = rateLimit(`webhook:${payload.user_id}:${ip}`, benefits.webhookLimitPerMinute, 60_000);
    if (!limiter.allowed) {
      return NextResponse.json({ ok: false, error: `Rate limit paket ${benefits.plan.name} tercapai.` }, { status: 429 });
    }

    const parsed = parseNotification({
      title: payload.title,
      body: payload.body,
      appName: payload.app_name,
      packageName: payload.package_name,
    });

    const rawNotification = {
      ...payload,
      parsed,
      plan: benefits.plan.id,
      ip_address: ip,
      user_agent: request.headers.get('user-agent'),
    };

    const { data: transaction, error } = await supabase.from('transactions').insert({
      user_id: payload.user_id,
      amount: parsed.amount,
      sender_name: parsed.senderName,
      provider_name: parsed.providerName,
      status: parsed.status,
      qris_payload_snapshot: settings?.qris_payload ?? null,
      raw_notification: rawNotification,
    }).select('*').single();

    await supabase.from('webhook_events').insert({
      user_id: payload.user_id,
      transaction_id: transaction?.id ?? null,
      provider_name: parsed.providerName,
      status: error ? 'failed' : 'accepted',
      ip_address: ip,
      payload: rawNotification,
      error_message: error?.message ?? null,
    });

    if (error) throw error;

    return NextResponse.json({ ok: true, transaction_id: transaction.id, parsed });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Webhook error.' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ ok: true, name: 'KOGRAPAY Webhook v1', requiredHeader: 'x-kograpay-api-key' });
}
