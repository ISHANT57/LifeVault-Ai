-- Phase 3: item_scans (AI extraction audit trail) + private storage bucket
-- for the scanned photos. No bootstrapping problem, same pattern as
-- inventory_items in migration 0003.

create table item_scans (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references stores(id) on delete cascade,
  image_path text not null,
  ai_raw_response jsonb,
  extracted_product_name text,
  extracted_batch_number text,
  extracted_mfg_date date,
  extracted_expiry_date date,
  confidence numeric,
  linked_item_id uuid references inventory_items(id),
  created_by uuid not null references profiles(id),
  created_at timestamptz not null default now()
);

alter table item_scans enable row level security;

create policy "store members can manage their scans"
  on item_scans for all
  using (is_store_member(store_id))
  with check (is_store_member(store_id));

-- private bucket for scan photos; objects are stored under `${store_id}/...`
insert into storage.buckets (id, name, public)
values ('scans', 'scans', false)
on conflict (id) do nothing;

create policy "store members can read their scan images"
  on storage.objects for select
  using (
    bucket_id = 'scans'
    and is_store_member((storage.foldername(name))[1]::uuid)
  );

create policy "store members can upload their scan images"
  on storage.objects for insert
  with check (
    bucket_id = 'scans'
    and is_store_member((storage.foldername(name))[1]::uuid)
  );
