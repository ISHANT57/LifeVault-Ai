import { getDaysUntilExpiry } from "../expiry";

export type NotificationSettings = {
  criticalDays: number;
  normalDays: number;
  advanceDays: number;
  longTermDays: number;
};

export type DigestItem = {
  id: string;
  productName: string;
  expiryDate: string;
};

export type DueNotification = {
  itemId: string;
  title: string;
  body: string;
};

/**
 * An item is "due" for a notification if it's already expired, or its days-
 * until-expiry exactly matches one of the store's configured thresholds.
 * Exact-match (not <=) keeps this a one-shot alert per threshold crossing
 * instead of re-firing every day inside the window.
 */
export function getDueNotifications(
  items: DigestItem[],
  settings: NotificationSettings,
  today: Date,
  alreadyNotifiedItemIds: Set<string>,
): DueNotification[] {
  const thresholds = new Set(
    [
      settings.criticalDays,
      settings.normalDays,
      settings.advanceDays,
      settings.longTermDays,
    ].filter((d) => d > 0),
  );

  const due: DueNotification[] = [];

  for (const item of items) {
    if (alreadyNotifiedItemIds.has(item.id)) continue;

    const days = getDaysUntilExpiry(item.expiryDate, today);
    const isExpired = days < 0;
    if (!isExpired && !thresholds.has(days)) continue;

    const title = isExpired
      ? `${item.productName} has expired`
      : days === 0
        ? `${item.productName} expires today`
        : `${item.productName} expires in ${days} day${days === 1 ? "" : "s"}`;

    due.push({
      itemId: item.id,
      title,
      body: `Expiry date: ${item.expiryDate}`,
    });
  }

  return due;
}
