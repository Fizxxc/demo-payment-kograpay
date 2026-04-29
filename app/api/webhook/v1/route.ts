// app/api/webhook/v1/route.ts

import { NextRequest, NextResponse } from 'next/server';

import { hashApiKey, isValidApiKeyFormat } from '@/lib/api-keys';
import { parseNotification } from '@/lib/notification-parser';
import { getPlanBenefits } from '@/lib/plans';
import { rateLimit } from '@/lib/rate-limit';
import { createAdminClient } from '@/lib/supabase/admin';
import type { NotificationPayload } from '@/lib/types';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function getClientIp(request: NextRequest) {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-real-ip') ||
    'unknown'
  );
}

function normalizeString(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

export async function GET() {
  return NextResponse.json({
    ok: true,
    name: 'KOGRAPAY Webhook v1',
    method: 'POST',
    requiredHeader: 'x-kograpay-api-key',
    requiredBody: {
      qris_key: 'qris_xxxxxxxxxxxxxxxx',
      title: 'DANA',
      body: 'Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA.',
    },
    note: 'Flow baru tidak membutuhkan user_id. User dikenali dari API key.',
  });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  try {
    const payload = (await request.json()) as NotificationPayload;

    const title = normalizeString(payload.title);
    const body = normalizeString(payload.body);
    const qrisKey = normalizeString(payload.qris_key);

    if (!title || !body) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Payload wajib memiliki title dan body.',
          example: {
            qris_key: 'qris_xxxxxxxxxxxxxxxx',
            title: 'DANA',
            body: 'Uang masuk Rp25.000 dari ANDI SAPUTRA berhasil diterima di DANA.',
          },
        },
        { status: 400 },
      );
    }

    const apiKey = request.headers.get('x-kograpay-api-key')?.trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Header x-kograpay-api-key wajib diisi.',
        },
        { status: 401 },
      );
    }

    if (!isValidApiKeyFormat(apiKey)) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Format API key tidak valid.',
        },
        { status: 401 },
      );
    }

    const apiKeyHash = hashApiKey(apiKey);
    const supabase = createAdminClient();

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('id,email,webhook_enabled,api_key_hash')
      .eq('api_key_hash', apiKeyHash)
      .maybeSingle();

    if (profileError) {
      throw profileError;
    }

    if (!profile) {
      return NextResponse.json(
        {
          ok: false,
          error: 'API key webhook tidak valid.',
        },
        { status: 401 },
      );
    }

    if (profile.webhook_enabled === false) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Webhook user sedang nonaktif.',
        },
        { status: 403 },
      );
    }

    let settingsQuery = supabase
      .from('user_settings')
      .select('user_id,qris_payload,qris_key,selected_plan')
      .eq('user_id', profile.id);

    if (qrisKey) {
      settingsQuery = settingsQuery.eq('qris_key', qrisKey);
    }

    const { data: settings, error: settingsError } =
      await settingsQuery.maybeSingle();

    if (settingsError) {
      throw settingsError;
    }

    if (!settings) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'QRIS key tidak ditemukan atau tidak cocok dengan API key user ini.',
        },
        { status: 404 },
      );
    }

    const finalQrisKey = qrisKey || settings.qris_key;

    if (!finalQrisKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            'User belum memiliki qris_key. Buka Settings lalu simpan ulang QRIS.',
        },
        { status: 400 },
      );
    }

    const benefits = getPlanBenefits(settings.selected_plan);

    const limiter = rateLimit(
      `webhook:${profile.id}:${finalQrisKey}:${ip}`,
      benefits.webhookLimitPerMinute,
      60_000,
    );

    if (!limiter.allowed) {
      return NextResponse.json(
        {
          ok: false,
          error: `Rate limit paket ${benefits.plan.name} tercapai.`,
          plan: benefits.plan,
        },
        { status: 429 },
      );
    }

    const appName =
      typeof payload.app_name === 'string'
        ? payload.app_name
        : typeof payload.provider === 'string'
          ? payload.provider
          : undefined;

    const packageName =
      typeof payload.package_name === 'string' ? payload.package_name : undefined;

    const parsed = parseNotification({
      title,
      body,
      appName,
      packageName,
    });

    if (!parsed.amount || parsed.amount <= 0) {
      await supabase.from('webhook_events').insert({
        user_id: profile.id,
        provider_name: parsed.providerName,
        status: 'failed',
        ip_address: ip,
        payload: {
          ...payload,
          qris_key: finalQrisKey,
          parsed,
          reason: 'amount_not_detected',
        },
        error_message: 'Nominal transaksi tidak terbaca.',
      });

      return NextResponse.json(
        {
          ok: false,
          error: 'Nominal transaksi tidak terbaca dari notifikasi.',
          parsed,
        },
        { status: 400 },
      );
    }

    const rawNotification = {
      ...payload,
      title,
      body,
      qris_key: finalQrisKey,
      parsed,
      plan: benefits.plan.id,
      ip_address: ip,
      user_agent: request.headers.get('user-agent'),
    };

    const { data: transaction, error: insertError } = await supabase
      .from('transactions')
      .insert({
        user_id: profile.id,
        amount: parsed.amount,
        sender_name: parsed.senderName,
        provider_name: parsed.providerName,
        status: parsed.status,
        qris_key: finalQrisKey,
        qris_payload_snapshot: settings.qris_payload ?? null,
        raw_notification: rawNotification,
      })
      .select('*')
      .single();

    if (insertError) {
      await supabase.from('webhook_events').insert({
        user_id: profile.id,
        provider_name: parsed.providerName,
        status: 'failed',
        ip_address: ip,
        payload: rawNotification,
        error_message: insertError.message,
      });

      throw insertError;
    }

    await supabase.from('webhook_events').insert({
      user_id: profile.id,
      transaction_id: transaction.id,
      provider_name: parsed.providerName,
      status: 'accepted',
      ip_address: ip,
      payload: rawNotification,
      error_message: null,
    });

    return NextResponse.json({
      ok: true,
      transaction_id: transaction.id,
      qris_key: finalQrisKey,
      parsed,
      transaction: {
        id: transaction.id,
        amount: transaction.amount,
        sender_name: transaction.sender_name,
        provider_name: transaction.provider_name,
        status: transaction.status,
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Webhook error.',
      },
      { status: 500 },
    );
  }
}