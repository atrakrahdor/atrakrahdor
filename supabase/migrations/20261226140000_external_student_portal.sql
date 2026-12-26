-- External student portal: separated identities, profile, lifetime entitlement, private payment orders.
-- The live schema was first applied and verified with Supabase SQL tools on 2026-12-26.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table if not exists public.external_student_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(btrim(full_name)) between 3 and 80),
  grade smallint not null check (grade between 7 and 12),
  field_of_study text not null default 'عمومی' check (char_length(btrim(field_of_study)) between 2 and 80),
  school_name text null check (school_name is null or char_length(btrim(school_name)) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint external_student_grade_field_consistency check (
    (grade between 7 and 9 and field_of_study = 'عمومی')
    or (grade between 10 and 12 and field_of_study <> 'عمومی')
  )
);

create table if not exists public.external_student_memberships (
  user_id uuid primary key references public.external_student_profiles(user_id) on delete cascade,
  plan_code text not null check (plan_code = 'lifetime'),
  status text not null check (status in ('active', 'suspended', 'refunded')),
  grade smallint not null check (grade between 7 and 12),
  field_of_study text not null check (char_length(btrim(field_of_study)) between 2 and 80),
  activated_at timestamptz not null default now(),
  expires_at timestamptz null check (expires_at is null),
  payment_order_id uuid null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists external_student_memberships_status_idx on public.external_student_memberships(status);

create table if not exists private.external_student_payment_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete restrict,
  plan_code text not null default 'lifetime' check (plan_code = 'lifetime'),
  grade smallint not null check (grade between 7 and 12),
  field_of_study text not null check (char_length(btrim(field_of_study)) between 2 and 80),
  provider text not null check (char_length(provider) between 2 and 40),
  provider_authority text null,
  provider_reference text null,
  amount_irr bigint not null check (amount_irr > 0),
  status text not null default 'created' check (status in ('created', 'pending', 'verified', 'failed', 'refunded')),
  discount_code_hash text null check (discount_code_hash is null or discount_code_hash ~ '^[0-9a-f]{64}$'),
  request_payload jsonb not null default '{}'::jsonb,
  verification_payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  verified_at timestamptz null,
  updated_at timestamptz not null default now()
);
create unique index if not exists external_student_payment_provider_ref_uidx on private.external_student_payment_orders(provider, provider_reference) where provider_reference is not null;
create index if not exists external_student_payment_user_created_idx on private.external_student_payment_orders(user_id, created_at desc);

create table if not exists private.external_student_discount_codes (
  code_hash text primary key check (code_hash ~ '^[0-9a-f]{64}$'),
  discount_percent numeric(5,2) null check (discount_percent is null or discount_percent between 0 and 100),
  discount_amount_irr bigint null check (discount_amount_irr is null or discount_amount_irr >= 0),
  is_active boolean not null default false,
  max_redemptions integer null check (max_redemptions is null or max_redemptions > 0),
  redemption_count integer not null default 0 check (redemption_count >= 0),
  starts_at timestamptz null,
  expires_at timestamptz null,
  created_at timestamptz not null default now(),
  constraint external_student_discount_one_value check (discount_percent is null or discount_amount_irr is null)
);
insert into private.external_student_discount_codes (code_hash, is_active)
values (encode(extensions.digest('atrak.lms.schol.31173159', 'sha256'), 'hex'), false)
on conflict (code_hash) do nothing;

alter table public.external_student_profiles enable row level security;
alter table public.external_student_memberships enable row level security;
alter table private.external_student_payment_orders enable row level security;
alter table private.external_student_discount_codes enable row level security;

revoke all on table public.external_student_profiles from public, anon, authenticated;
revoke all on table public.external_student_memberships from public, anon, authenticated;
revoke all on table private.external_student_payment_orders from public, anon, authenticated;
revoke all on table private.external_student_discount_codes from public, anon, authenticated;

grant all on table public.external_student_profiles to service_role;
grant all on table public.external_student_memberships to service_role;
grant all on table private.external_student_payment_orders to service_role;
grant all on table private.external_student_discount_codes to service_role;


-- Entitlements are tied to the exact grade/track selected in the profile.
alter table public.external_student_memberships
  add constraint external_student_membership_grade_field_consistency
  check (
    (grade between 7 and 9 and field_of_study = 'عمومی')
    or (grade between 10 and 12 and field_of_study <> 'عمومی')
  );

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'external_student_memberships_payment_order_fk'
      and conrelid = 'public.external_student_memberships'::regclass
  ) then
    alter table public.external_student_memberships
      add constraint external_student_memberships_payment_order_fk
      foreign key (payment_order_id)
      references private.external_student_payment_orders(id)
      on delete set null;
  end if;
end $$;

create unique index if not exists external_student_memberships_payment_order_uidx
  on public.external_student_memberships(payment_order_id)
  where payment_order_id is not null;

-- Explicit deny policies document that browser roles cannot read or write these records.
do $$
begin
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='external_student_profiles' and policyname='deny_direct_access_external_student_profiles') then
    execute 'create policy deny_direct_access_external_student_profiles on public.external_student_profiles for all to anon, authenticated using (false) with check (false)';
  end if;
  if not exists (select 1 from pg_policies where schemaname='public' and tablename='external_student_memberships' and policyname='deny_direct_access_external_student_memberships') then
    execute 'create policy deny_direct_access_external_student_memberships on public.external_student_memberships for all to anon, authenticated using (false) with check (false)';
  end if;
  if not exists (select 1 from pg_policies where schemaname='private' and tablename='external_student_payment_orders' and policyname='deny_direct_access_external_payment_orders') then
    execute 'create policy deny_direct_access_external_payment_orders on private.external_student_payment_orders for all to anon, authenticated using (false) with check (false)';
  end if;
  if not exists (select 1 from pg_policies where schemaname='private' and tablename='external_student_discount_codes' and policyname='deny_direct_access_external_discount_codes') then
    execute 'create policy deny_direct_access_external_discount_codes on private.external_student_discount_codes for all to anon, authenticated using (false) with check (false)';
  end if;
end $$;
