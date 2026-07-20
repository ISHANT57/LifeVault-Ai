-- Free-text shelf location so staff can find a product in the store, not
-- just track its expiry. Nullable: existing and AI-scanned items have no
-- location until someone fills it in.
alter table inventory_items add column location text;
