// app/api/settings/api-key/route.ts

import { NextResponse } from 'next/server';

import {
  createApiKeyHint,
  generateApiKey,
  hashApiKey,
} from '@/lib/api-keys';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST() {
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

    const apiKey = generateApiKey();
    const apiKeyHash = hashApiKey(apiKey);
    const hint = createApiKeyHint(apiKey);

    const admin = createAdminClient();

    const { error: updateError } = await admin
      .from('profiles')
      .update({
        api_key_hash: apiKeyHash,
        webhook_enabled: true,
        updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (updateError) {
      throw updateError;
    }

    const { error: settingsError } = await admin.from('user_settings').upsert({
      user_id: user.id,
      webhook_secret_hint: hint,
      updated_at: new Date().toISOString(),
    });

    if (settingsError) {
      throw settingsError;
    }

    return NextResponse.json({
      ok: true,
      apiKey,
      hint,
      message:
        'API key berhasil dibuat. Simpan sekarang karena hanya ditampilkan sekali.',
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : 'Gagal membuat API key.',
      },
      { status: 500 },
    );
  }
}