-- Phase 2: inventory items (manual entry). No bootstrapping problem here —
-- unlike organizations/stores in Phase 0/1, a caller must already be a
-- store_member to have a store_id to act on, so a direct RLS policy is safe.

create type item_status as enum ('active', 'sold', 'disposed');
create type item_source as enum ('ai_scan', 'manual');

create table inventory_items (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  product_name text not null,
  batch_number text,
  mfg_date date,
  expiry_date date not null,
  quantity numeric,
  unit text,
  status item_status not null default 'active',
  source item_source not null default 'manual',
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index inventory_items_store_expiry_idx on inventory_items (store_id, expiry_date);

alter table inventory_items enable row level security;

create policy "store members can manage their inventory"
  on inventory_items for all
  using (is_store_member(store_id))
  with check (is_store_member(store_id));

-- keep updated_at current on every edit
create or replace function set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger inventory_items_set_updated_at
  before update on inventory_items
  for each row execute procedure set_updated_at();
