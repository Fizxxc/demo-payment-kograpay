-- =========================================================
-- KOGRAPAY v4 Migration
-- API key per user, QRIS key, dan kontrol paket dari admin.
-- Aman dijalankan berulang kali.
-- =========================================================

alter table public.user_settings
add column if not exists qris_key text;

alter table public.profiles
add column if not exists api_key_hash text;

-- Pastikan hanya ada 1 subscription aktif row per user untuk kebutuhan upsert admin.
do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'subscriptions_user_id_unique'
      and conrelid = 'public.subscriptions'::regclass
  ) then
    alter table public.subscriptions
    add constraint subscriptions_user_id_unique unique (user_id);
  end if;
end $$;

create index if not exists user_settings_qris_key_idx
on public.user_settings(qris_key);

create index if not exists profiles_api_key_hash_idx
on public.profiles(api_key_hash);

-- Admin boleh update subscription. User hanya baca miliknya sendiri.
drop policy if exists "Subscriptions admin can manage" on public.subscriptions;
create policy "Subscriptions admin can manage"
on public.subscriptions
for all
using (public.is_admin())
with check (public.is_admin());
