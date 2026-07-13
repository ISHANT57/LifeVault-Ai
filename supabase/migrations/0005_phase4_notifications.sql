-- Phase 4: notification settings + notifications, plus a backfill for
-- stores created before this migration and an update to the onboarding RPC
-- so every new store gets default settings from day one.

create table notification_settings (
  store_id uuid primary key references stores(id) on delete cascade,
  critical_days int not null default 1,
  normal_days int not null default 3,
  advance_days int not null default 7,
  long_term_days int not null default 30,
  email_enabled boolean not null default true
);

alter table notification_settings enable row level security;

create policy "store members can view notification settings"
  on notification_settings for select
  using (is_store_member(store_id));

create policy "store owners can update notification settings"
  on notification_settings for update
  using (is_store_owner(store_id))
  with check (is_store_owner(store_id));

create type notification_channel as enum ('in_app', 'email');

create table notifications (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  item_id uuid references inventory_items(id) on delete cascade,
  channel notification_channel not null default 'in_app',
  title text not null,
  body text,
  read_at timestamptz,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_store_created_idx on notifications (store_id, created_at desc);

alter table notifications enable row level security;

-- Members can read and mark-as-read, but never insert/delete directly —
-- rows are only ever written by the cron job's service-role client.
create policy "store members can view their notifications"
  on notifications for select
  using (is_store_member(store_id));

create policy "store members can mark their notifications read"
  on notifications for update
  using (is_store_member(store_id))
  with check (is_store_member(store_id));

-- backfill settings for stores created before this migration
insert into notification_settings (store_id)
select id from stores
where id not in (select store_id from notification_settings);

-- onboarding now also creates default notification settings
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
  insert into notification_settings (store_id) values (v_store_id);

  return query select v_org_id, v_store_id;
end;
$$;
