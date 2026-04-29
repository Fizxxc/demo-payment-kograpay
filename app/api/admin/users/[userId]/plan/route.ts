import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';
import { createClient } from '@/lib/supabase/server';
import type { PackageTier, SubscriptionStatus } from '@/lib/types';

const bodySchema = z.object({
  plan_id: z.enum(['starter', 'growth', 'scale', 'enterprise']),
  status: z.enum(['trialing', 'active', 'past_due', 'cancelled']).default('active'),
});

async function assertAdmin() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false as const, status: 401, error: 'Unauthorized.' };

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).maybeSingle<{ role: string }>();
  if (profile?.role !== 'admin') return { ok: false as const, status: 403, error: 'Admin only.' };
  return { ok: true as const, userId: user.id };
}

export async function PATCH(request: NextRequest, context: { params: { userId: string } }) {
  try {
    const adminCheck = await assertAdmin();
    if (!adminCheck.ok) {
      return NextResponse.json({ ok: false, error: adminCheck.error }, { status: adminCheck.status });
    }

    const parsed = bodySchema.parse(await request.json()) as { plan_id: PackageTier; status: SubscriptionStatus };
    const targetUserId = context.params.userId;
    const admin = createAdminClient();

    const periodEnd = new Date();
    periodEnd.setDate(periodEnd.getDate() + 30);

    const { error: subscriptionError } = await admin.from('subscriptions').upsert(
      {
        user_id: targetUserId,
        plan_id: parsed.plan_id,
        status: parsed.status,
        current_period_start: new Date().toISOString(),
        current_period_end: periodEnd.toISOString(),
      },
      { onConflict: 'user_id' },
    );
    if (subscriptionError) throw subscriptionError;

    const { error: settingsError } = await admin.from('user_settings').upsert(
      { user_id: targetUserId, selected_plan: parsed.plan_id },
      { onConflict: 'user_id' },
    );
    if (settingsError) throw settingsError;

    await admin.from('admin_audit_logs').insert({
      actor_id: adminCheck.userId,
      action: 'update_user_plan',
      target_table: 'subscriptions',
      target_id: targetUserId,
      metadata: parsed,
    });

    return NextResponse.json({ ok: true, plan_id: parsed.plan_id, status: parsed.status });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : 'Gagal update paket user.' }, { status: 500 });
  }
}
