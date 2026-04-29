import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import { generateWebhookSecret, getSecretHint, hashSecret } from '@/lib/api-keys';

export async function POST() {
  try {
    const supabase = createClient();
    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json({ ok: false, error: 'Unauthorized.' }, { status: 401 });
    }

    const plainSecret = generateWebhookSecret();
    const secretHash = hashSecret(plainSecret);
    const hint = getSecretHint(plainSecret);
    const admin = createAdminClient();

    const { error: profileError } = await admin.from('profiles').update({ api_key_hash: secretHash }).eq('id', user.id);
    if (profileError) throw profileError;

    const { error: settingsError } = await admin.from('user_settings').upsert({ user_id: user.id, webhook_secret_hint: hint }, { onConflict: 'user_id' });
    if (settingsError) throw settingsError;

    return NextResponse.json({ ok: true, apiKey: plainSecret, hint, message: 'API key hanya ditampilkan sekali. Simpan di Android Notification Forwarder.' });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Gagal membuat API key.' }, { status: 500 });
  }
}
