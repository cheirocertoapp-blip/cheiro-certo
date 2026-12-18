-- Estrutura inicial para alertas persistentes.
-- Execute somente em um projeto Supabase NOVO do Cheiro Certo.
create extension if not exists pgcrypto;

create table if not exists public.price_alerts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source text not null check (source in ('mercado_livre', 'amazon', 'epoca')),
  external_product_id text not null,
  product_title text not null,
  product_url text not null,
  image_url text,
  current_price numeric(12,2),
  target_price numeric(12,2) not null check (target_price > 0),
  active boolean not null default true,
  last_notified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, source, external_product_id)
);

alter table public.price_alerts enable row level security;

create policy "Users can view their own price alerts"
on public.price_alerts for select
using (auth.uid() = user_id);

create policy "Users can create their own price alerts"
on public.price_alerts for insert
with check (auth.uid() = user_id);

create policy "Users can update their own price alerts"
on public.price_alerts for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "Users can delete their own price alerts"
on public.price_alerts for delete
using (auth.uid() = user_id);

create table if not exists public.price_checks (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  external_product_id text not null,
  price numeric(12,2) not null,
  checked_at timestamptz not null default now()
);

create index if not exists price_checks_product_date_idx
on public.price_checks(source, external_product_id, checked_at desc);
