// app/api/settings/qris/route.ts

import { NextResponse } from 'next/server';

import {
  createQrisKey,
  normalizeQrisPayload,
  validateQrisPayload,
} from '@/lib/qris';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Unauthorized.',
        },
        { status: 401 },
      );
    }

    const body = (await request.json()) as {
      qris_payload?: string;
      qris_image_url?: string | null;
    };

    const qrisPayload = normalizeQrisPayload(body.qris_payload ?? '');
    const validation = validateQrisPayload(qrisPayload);

    if (!validation.ok) {
      return NextResponse.json(
        {
          ok: false,
          error: validation.message,
          providerHint: validation.providerHint,
        },
        { status: 400 },
      );
    }

    const qrisKey = createQrisKey(user.id);
    const admin = createAdminClient();

    const { error } = await admin.from('user_settings').upsert({
      user_id: user.id,
      qris_payload: validation.value,
      qris_image_url: body.qris_image_url ?? null,
      qris_key: qrisKey,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      ok: true,
      qris_key: qrisKey,
      providerHint: validation.providerHint,
      message: 'QRIS berhasil disimpan.',
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : 'Gagal menyimpan QRIS.',
      },
      { status: 500 },
    );
  }
}