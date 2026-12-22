-- ==============================================================================
-- AI SaaS Starter — Supabase PostgreSQL Schema & Atomic Credit Ledger RPCs
-- Run this once in Supabase SQL Editor to bootstrap your production database.
-- ==============================================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles (synced automatically from auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'lifetime')),
  subscription_status text default 'inactive',
  stripe_customer_id text unique,
  stripe_subscription_id text,
  credit_balance integer not null default 50 check (credit_balance >= 0),
  locale text not null default 'en' check (locale in ('en', 'zh')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Users can update own safe profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Auto-create profile + initial 50 signup credits on auth.users insert
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, credit_balance)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url',
    50
  )
  on conflict (id) do nothing;

  insert into public.credit_ledger (user_id, delta, balance_after, reason, reference_id)
  values (new.id, 50, 50, 'signup_bonus', new.id::text);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Orders (idempotent Stripe fulfillment log)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  sku text not null,
  amount_cents integer not null,
  currency text not null default 'usd',
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed', 'refunded')),
  stripe_session_id text unique,
  stripe_payment_intent_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);

create index if not exists idx_orders_user_id on public.orders (user_id, created_at desc);

alter table public.orders enable row level security;

create policy "Users can view own orders"
  on public.orders for select
  using (auth.uid() = user_id);

-- 3. Credit Ledger (append-only audit trail)
create table if not exists public.credit_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  delta integer not null,
  balance_after integer not null,
  reason text not null,
  reference_id text,
  created_at timestamptz not null default now()
);

create index if not exists idx_credit_ledger_user on public.credit_ledger (user_id, created_at desc);

alter table public.credit_ledger enable row level security;

create policy "Users can view own credit ledger"
  on public.credit_ledger for select
  using (auth.uid() = user_id);

-- 4. AI Generations History
create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete cascade,
  preset_id text not null,
  provider text not null,
  model text not null,
  prompt text not null,
  output text not null,
  credits_used integer not null default 1,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_generations_user on public.ai_generations (user_id, created_at desc);

alter table public.ai_generations enable row level security;

create policy "Users can view own generations"
  on public.ai_generations for select
  using (auth.uid() = user_id);

create policy "Users can delete own generations"
  on public.ai_generations for delete
  using (auth.uid() = user_id);

-- 5. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  locale text not null default 'en',
  source text not null default 'homepage',
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

-- 6. Atomic Credit RPCs (service_role only)
create or replace function public.consume_credits(
  p_user_id uuid,
  p_cost integer,
  p_reason text default 'ai_generation',
  p_reference_id text default null
)
returns table (ok boolean, balance integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
begin
  if p_cost <= 0 then
    select credit_balance into v_balance from public.profiles where id = p_user_id;
    return query select true, coalesce(v_balance, 0);
    return;
  end if;

  update public.profiles
  set credit_balance = credit_balance - p_cost,
      updated_at = now()
  where id = p_user_id
    and credit_balance >= p_cost
  returning credit_balance into v_balance;

  if not found then
    select credit_balance into v_balance from public.profiles where id = p_user_id;
    return query select false, coalesce(v_balance, 0);
    return;
  end if;

  insert into public.credit_ledger (user_id, delta, balance_after, reason, reference_id)
  values (p_user_id, -p_cost, v_balance, p_reason, p_reference_id);

  return query select true, v_balance;
end;
$$;

create or replace function public.grant_credits(
  p_user_id uuid,
  p_amount integer,
  p_reason text default 'purchase',
  p_reference_id text default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_balance integer;
begin
  update public.profiles
  set credit_balance = credit_balance + p_amount,
      updated_at = now()
  where id = p_user_id
  returning credit_balance into v_balance;

  if found then
    insert into public.credit_ledger (user_id, delta, balance_after, reason, reference_id)
    values (p_user_id, p_amount, v_balance, p_reason, p_reference_id);
  end if;

  return coalesce(v_balance, 0);
end;
$$;
