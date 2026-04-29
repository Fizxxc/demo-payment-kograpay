-- KOGRAPAY Supabase Schema v2
-- Jalankan di Supabase SQL Editor.

create extension if not exists "pgcrypto";

create type public.transaction_status as enum ('pending', 'success', 'failed');
create type public.user_role as enum ('user', 'admin');
create type public.package_tier as enum ('starter', 'growth', 'scale', 'enterprise');
create type public.subscription_status as enum ('trialing', 'active', 'past_due', 'cancelled');

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  business_name text,
  phone text,
  role public.user_role not null default 'user',
  api_key_hash text,
  webhook_enabled boolean not null default true,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.plans (
  id public.package_tier primary key,
  name text not null,
  price_monthly integer not null default 0,
  transaction_limit integer not null default 500,
  webhook_limit_per_minute integer not null default 30,
  features jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.user_settings (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  qris_payload text,
  qris_image_url text,
  qris_key text,
  selected_plan public.package_tier not null default 'starter' references public.plans(id),
  webhook_secret_hint text,
  notification_sound_enabled boolean not null default true,
  realtime_toast_enabled boolean not null default true,
  success_keywords text[] not null default array['berhasil','masuk','diterima'],
  allowed_providers text[] not null default array['DANA','ShopeePay','GoPay','BCA','Mandiri','BRI','BNI','OVO'],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade unique,
  plan_id public.package_tier not null references public.plans(id),
  status public.subscription_status not null default 'trialing',
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null default (now() + interval '30 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount bigint not null check (amount >= 0),
  sender_name text,
  provider_name text,
  status public.transaction_status not null default 'pending',
  qris_payload_snapshot text,
  raw_notification jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete set null,
  transaction_id uuid references public.transactions(id) on delete set null,
  provider_name text,
  status text not null,
  ip_address text,
  payload jsonb not null default '{}'::jsonb,
  error_message text,
  created_at timestamptz not null default now()
);

create table if not exists public.notification_devices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  device_name text not null,
  platform text not null default 'android',
  last_seen_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_table text,
  target_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists transactions_user_id_created_at_idx on public.transactions(user_id, created_at desc);
create index if not exists transactions_status_idx on public.transactions(status);
create index if not exists transactions_raw_notification_gin_idx on public.transactions using gin(raw_notification);
create index if not exists webhook_events_user_id_created_at_idx on public.webhook_events(user_id, created_at desc);

insert into public.plans(id, name, price_monthly, transaction_limit, webhook_limit_per_minute, features)
values
('starter','Starter',49000,500,30,'["1 QRIS statis","Webhook dasar","Realtime dashboard","Riwayat transaksi 30 hari"]'),
('growth','Growth',149000,5000,120,'["3 QRIS usaha","Smart parser multi-provider","Export CSV","Notifikasi sukses realtime"]'),
('scale','Scale',399000,25000,300,'["Cabang tak terbatas","Admin audit log","Prioritas parser","SLA monitoring"]'),
('enterprise','Enterprise',0,999999999,1000,'["Custom onboarding","Dedicated secret rotation","Custom retention","Support integrasi"]')
on conflict (id) do update set
  name = excluded.name,
  price_monthly = excluded.price_monthly,
  transaction_limit = excluded.transaction_limit,
  webhook_limit_per_minute = excluded.webhook_limit_per_minute,
  features = excluded.features;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security definer
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
drop trigger if exists user_settings_set_updated_at on public.user_settings;
create trigger user_settings_set_updated_at before update on public.user_settings for each row execute procedure public.set_updated_at();
drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at before update on public.subscriptions for each row execute procedure public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles(id, email, full_name)
  values (new.id, coalesce(new.email, ''), coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;

  insert into public.user_settings(user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  insert into public.subscriptions(user_id, plan_id)
  values (new.id, 'starter')
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin')
$$;

alter table public.profiles enable row level security;
alter table public.plans enable row level security;
alter table public.user_settings enable row level security;
alter table public.subscriptions enable row level security;
alter table public.transactions enable row level security;
alter table public.webhook_events enable row level security;
alter table public.notification_devices enable row level security;
alter table public.admin_audit_logs enable row level security;

-- Plans bisa dibaca semua user login.
drop policy if exists "Plans readable" on public.plans;
create policy "Plans readable" on public.plans for select using (auth.role() = 'authenticated');

-- Owner policies.
drop policy if exists "Profiles owner read" on public.profiles;
create policy "Profiles owner read" on public.profiles for select using (auth.uid() = id or public.is_admin());
drop policy if exists "Profiles owner insert" on public.profiles;
create policy "Profiles owner insert" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "Profiles owner update" on public.profiles;
create policy "Profiles owner update" on public.profiles for update using (auth.uid() = id or public.is_admin()) with check (auth.uid() = id or public.is_admin());

drop policy if exists "Settings owner all" on public.user_settings;
create policy "Settings owner all" on public.user_settings for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Subscriptions owner read" on public.subscriptions;
create policy "Subscriptions owner read" on public.subscriptions for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Transactions owner read" on public.transactions;
create policy "Transactions owner read" on public.transactions for select using (auth.uid() = user_id or public.is_admin());
drop policy if exists "Transactions owner insert" on public.transactions;
create policy "Transactions owner insert" on public.transactions for insert with check (auth.uid() = user_id);
drop policy if exists "Transactions owner update" on public.transactions;
create policy "Transactions owner update" on public.transactions for update using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Webhook events owner read" on public.webhook_events;
create policy "Webhook events owner read" on public.webhook_events for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "Devices owner all" on public.notification_devices;
create policy "Devices owner all" on public.notification_devices for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

drop policy if exists "Audit admin read" on public.admin_audit_logs;
create policy "Audit admin read" on public.admin_audit_logs for select using (public.is_admin());

-- Storage bucket untuk gambar QRIS. Jalankan sekali, atau buat manual dari Dashboard Supabase.
insert into storage.buckets (id, name, public)
values ('qris-assets', 'qris-assets', true)
on conflict (id) do nothing;

drop policy if exists "QRIS images owner upload" on storage.objects;
create policy "QRIS images owner upload" on storage.objects
for insert with check (bucket_id = 'qris-assets' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "QRIS images public read" on storage.objects;
create policy "QRIS images public read" on storage.objects
for select using (bucket_id = 'qris-assets');

-- Supabase Realtime publication
alter publication supabase_realtime add table public.transactions;
alter publication supabase_realtime add table public.webhook_events;

-- =========================================================
-- KOGRAPAY v4 PATCH: API key, QRIS key, admin package control
-- Aman dijalankan setelah schema lama.
-- =========================================================

alter table public.user_settings
add column if not exists qris_key text;

alter table public.profiles
add column if not exists api_key_hash text;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'subscriptions_user_id_unique'
      and conrelid = 'public.subscriptions'::regclass
  ) then
    alter table public.subscriptions
    add constraint subscriptions_user_id_unique unique (user_id);
  end if;
end $$;

create index if not exists user_settings_qris_key_idx on public.user_settings(qris_key);
create index if not exists profiles_api_key_hash_idx on public.profiles(api_key_hash);
