-- Phase 1: invites + onboarding/invite RPC functions.
-- Mutations for organizations/stores/store_members/invites all go through
-- SECURITY DEFINER functions below rather than raw table INSERT policies —
-- avoids the chicken-and-egg RLS problem noted in migration 0001 and keeps
-- every privileged action in one auditable place.

create or replace function is_store_owner(target_store_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from store_members
    where store_id = target_store_id and user_id = auth.uid() and role = 'owner'
  );
$$;

-- teammates can see each other's basic profile (name/email), not just their own
create policy "store members can view profiles of teammates"
  on profiles for select
  using (
    exists (
      select 1 from store_members sm1
      join store_members sm2 on sm1.store_id = sm2.store_id
      where sm1.user_id = auth.uid() and sm2.user_id = profiles.id
    )
  );

-- invites ---------------------------------------------------------------------

create type invite_status as enum ('pending', 'accepted', 'expired');

create table invites (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  email text not null,
  role member_role not null default 'staff',
  token text not null unique,
  status invite_status not null default 'pending',
  invited_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

alter table invites enable row level security;

create policy "store members can view their store's invites"
  on invites for select
  using (is_store_member(store_id));

-- onboarding: create the first org + store + owner membership atomically ------

create or replace function create_organization_and_store(
  p_org_name text,
  p_store_name text,
  p_vertical text default 'pharmacy',
  p_address text default null
)
returns table (org_id uuid, store_id uuid)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_org_id uuid;
  v_store_id uuid;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  insert into organizations (name) values (p_org_name) returning id into v_org_id;
  insert into stores (org_id, name, vertical, address)
    values (v_org_id, p_store_name, p_vertical, p_address)
    returning id into v_store_id;
  insert into store_members (store_id, user_id, role)
    values (v_store_id, auth.uid(), 'owner');

  return query select v_org_id, v_store_id;
end;
$$;

grant execute on function create_organization_and_store(text, text, text, text) to authenticated;

-- invites: create (owner only), preview by token, accept ----------------------

create or replace function create_invite(
  p_store_id uuid,
  p_email text,
  p_role member_role default 'staff'
)
returns invites
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite invites;
begin
  if not is_store_owner(p_store_id) then
    raise exception 'only store owners can invite staff';
  end if;

  insert into invites (store_id, email, role, token, invited_by, expires_at)
  values (
    p_store_id,
    lower(p_email),
    p_role,
    encode(gen_random_bytes(24), 'hex'),
    auth.uid(),
    now() + interval '7 days'
  )
  returning * into v_invite;

  return v_invite;
end;
$$;

grant execute on function create_invite(uuid, text, member_role) to authenticated;

create or replace function get_invite_by_token(p_token text)
returns table (
  store_name text,
  role member_role,
  email text,
  status invite_status,
  expires_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select s.name, i.role, i.email, i.status, i.expires_at
  from invites i
  join stores s on s.id = i.store_id
  where i.token = p_token;
$$;

grant execute on function get_invite_by_token(text) to anon, authenticated;

create or replace function accept_invite(p_token text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_invite invites;
  v_user_email text;
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;

  select * into v_invite from invites where token = p_token;

  if v_invite is null then
    raise exception 'invite not found';
  end if;
  if v_invite.status <> 'pending' then
    raise exception 'invite is no longer valid';
  end if;
  if v_invite.expires_at < now() then
    update invites set status = 'expired' where id = v_invite.id;
    raise exception 'invite has expired';
  end if;

  select email into v_user_email from auth.users where id = auth.uid();
  if lower(v_user_email) <> v_invite.email then
    raise exception 'this invite was sent to a different email address';
  end if;

  insert into store_members (store_id, user_id, role)
  values (v_invite.store_id, auth.uid(), v_invite.role)
  on conflict (store_id, user_id) do nothing;

  update invites set status = 'accepted' where id = v_invite.id;

  return v_invite.store_id;
end;
$$;

grant execute on function accept_invite(text) to authenticated;
