-- Per-item reorder point so the dashboard/inventory list can flag low stock.
-- Nullable: feature is opt-in per item, off until someone sets a threshold.
alter table inventory_items add column reorder_threshold numeric;
