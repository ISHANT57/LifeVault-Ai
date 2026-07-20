export type ExpiryBucket = "expired" | "critical" | "soon" | "ok";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/** Whole days between `today` and `expiryDate` (negative if already past). */
export function getDaysUntilExpiry(expiryDate: string | Date, today: Date): number {
  const expiry = startOfDay(
    typeof expiryDate === "string" ? new Date(expiryDate) : expiryDate,
  );
  const from = startOfDay(today);
  return Math.round((expiry.getTime() - from.getTime()) / MS_PER_DAY);
}

/**
 * Buckets match the PRD's notification tiers: critical = today/tomorrow,
 * soon = within the 7-day "advance" window, ok = beyond that.
 */
export function getExpiryBucket(
  expiryDate: string | Date,
  today: Date,
): ExpiryBucket {
  const days = getDaysUntilExpiry(expiryDate, today);

  if (days < 0) return "expired";
  if (days <= 1) return "critical";
  if (days <= 7) return "soon";
  return "ok";
}

export const EXPIRY_BUCKET_LABEL: Record<ExpiryBucket, string> = {
  expired: "Expired",
  critical: "Expires today/tomorrow",
  soon: "Expiring soon",
  ok: "OK",
};

export type ValuedItem = {
  expiry_date: string;
  price: number | null;
  quantity: number | null;
};

export type InventorySummary = {
  total: number;
  counts: Record<ExpiryBucket, number>;
  value: Record<ExpiryBucket, number>;
};

/**
 * Count and value each active item by expiry bucket in a single pass.
 * Value = price * quantity; items with no price contribute 0, and a missing
 * quantity is treated as a single unit. Kept pure (no DB) so the money math
 * is unit-testable outside the dashboard component.
 */
export function summarizeInventory(
  items: ValuedItem[],
  today: Date,
): InventorySummary {
  const counts: Record<ExpiryBucket, number> = {
    expired: 0,
    critical: 0,
    soon: 0,
    ok: 0,
  };
  const value: Record<ExpiryBucket, number> = {
    expired: 0,
    critical: 0,
    soon: 0,
    ok: 0,
  };

  for (const item of items) {
    const bucket = getExpiryBucket(item.expiry_date, today);
    counts[bucket]++;
    if (item.price != null) value[bucket] += item.price * (item.quantity ?? 1);
  }

  return { total: items.length, counts, value };
}
