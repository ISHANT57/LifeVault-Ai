-- Unit price so the dashboard can show value-at-risk — the money the store
-- is about to lose to expiry. Nullable: existing and AI-scanned items have no
-- price and are simply excluded from the value math until someone fills it in.
alter table inventory_items add column price numeric;
