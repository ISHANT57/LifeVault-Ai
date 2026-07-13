-- Phase 0: core multi-tenant schema (organizations, stores, profiles, store_members)
-- Apply this in the Supabase SQL editor (or via `supabase db push` if using the CLI).

create extension if not exists "pgcrypto";

-- organizations & stores -----------------------------------------------------

create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table stores (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  vertical text not null default 'pharmacy',
  address text,
  created_at timestamptz not null default now()
);

-- profiles mirrors auth.users --------------------------------------------------

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null,
  created_at timestamptz not null default now()
);

-- auto-create a profile row whenever a new auth user signs up
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- store membership -------------------------------------------------------------

create type member_role as enum ('owner', 'staff');

create table store_members (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  role member_role not null default 'staff',
  created_at timestamptz not null default now(),
  unique (store_id, user_id)
);

-- row level security -------------------------------------------------------------

create or replace function is_store_member(target_store_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from store_members
    where store_id = target_store_id and user_id = auth.uid()
  );
$$;

alter table organizations enable row level security;
alter table stores enable row level security;
alter table profiles enable row level security;
alter table store_members enable row level security;

create policy "members can view their own organization"
  on organizations for select
  using (
    exists (
      select 1 from stores s
      where s.org_id = organizations.id and is_store_member(s.id)
    )
  );

create policy "members can view their own stores"
  on stores for select
  using (is_store_member(id));

create policy "users can view and update their own profile"
  on profiles for select
  using (id = auth.uid());

create policy "users can update their own profile"
  on profiles for update
  using (id = auth.uid());

create policy "store members can view fellow members of their store"
  on store_members for select
  using (is_store_member(store_id));

-- NOTE: insert/update policies for organizations/stores/store_members are
-- intentionally deferred to Phase 1 (Authentication & Onboarding). Creating
-- the first store for a new owner is a chicken-and-egg case (you must be a
-- member to pass is_store_member(), but the store doesn't exist yet) that
-- needs a dedicated security-definer RPC (createOrganizationAndStore), not
-- a plain RLS policy. Until Phase 1 ships, rows are inserted via the
-- Supabase SQL editor (service-role access bypasses RLS).
