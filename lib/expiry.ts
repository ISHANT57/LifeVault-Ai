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
