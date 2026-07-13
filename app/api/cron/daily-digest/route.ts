import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getDueNotifications,
  type DigestItem,
  type NotificationSettings,
} from "@/lib/notifications/digest";
import { sendDigestEmail } from "@/lib/notifications/email";

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();
  const today = new Date();
  const startOfDay = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );

  const { data: stores, error: storesError } = await supabase
    .from("stores")
    .select("id, name");

  if (storesError) {
    return NextResponse.json({ error: storesError.message }, { status: 500 });
  }

  let notificationsCreated = 0;
  let emailsSent = 0;

  for (const store of stores ?? []) {
    const { data: settingsRow } = await supabase
      .from("notification_settings")
      .select(
        "critical_days, normal_days, advance_days, long_term_days, email_enabled",
      )
      .eq("store_id", store.id)
      .maybeSingle();

    const settings: NotificationSettings = {
      criticalDays: settingsRow?.critical_days ?? 1,
      normalDays: settingsRow?.normal_days ?? 3,
      advanceDays: settingsRow?.advance_days ?? 7,
      longTermDays: settingsRow?.long_term_days ?? 30,
    };

    const { data: items } = await supabase
      .from("inventory_items")
      .select("id, product_name, expiry_date")
      .eq("store_id", store.id)
      .eq("status", "active");

    if (!items || items.length === 0) continue;

    const { data: existingToday } = await supabase
      .from("notifications")
      .select("item_id")
      .eq("store_id", store.id)
      .gte("created_at", startOfDay.toISOString());

    const alreadyNotified = new Set(
      (existingToday ?? [])
        .map((n) => n.item_id)
        .filter((id): id is string => Boolean(id)),
    );

    const digestItems: DigestItem[] = items.map((i) => ({
      id: i.id,
      productName: i.product_name,
      expiryDate: i.expiry_date,
    }));

    const due = getDueNotifications(digestItems, settings, today, alreadyNotified);
    if (due.length === 0) continue;

    const { error: insertError } = await supabase.from("notifications").insert(
      due.map((d) => ({
        store_id: store.id,
        item_id: d.itemId,
        channel: "in_app" as const,
        title: d.title,
        body: d.body,
        sent_at: new Date().toISOString(),
      })),
    );
    if (insertError) continue;
    notificationsCreated += due.length;

    if (settingsRow?.email_enabled === false) continue;

    const { data: owners } = await supabase
      .from("store_members")
      .select("profiles(email)")
      .eq("store_id", store.id)
      .eq("role", "owner");

    const ownerEmails = (owners ?? [])
      .map(
        (o) => (o.profiles as unknown as { email: string } | null)?.email,
      )
      .filter((e): e is string => Boolean(e));

    let anyEmailSent = false;
    for (const email of ownerEmails) {
      const result = await sendDigestEmail(email, store.name, due);
      if (result.sent) {
        emailsSent++;
        anyEmailSent = true;
      }
    }

    if (anyEmailSent) {
      await supabase.from("notifications").insert(
        due.map((d) => ({
          store_id: store.id,
          item_id: d.itemId,
          channel: "email" as const,
          title: d.title,
          body: d.body,
          sent_at: new Date().toISOString(),
        })),
      );
    }
  }

  return NextResponse.json({
    storesProcessed: (stores ?? []).length,
    notificationsCreated,
    emailsSent,
  });
}
