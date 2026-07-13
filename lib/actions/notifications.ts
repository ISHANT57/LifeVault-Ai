"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { notificationSettingsSchema } from "@/lib/validations/settings";

export async function markNotificationRead(notificationId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", notificationId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/notifications");
}

export async function updateNotificationSettings(
  _prevState: { error?: string; success?: boolean } | null,
  formData: FormData,
) {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    return { error: "No store found for this account" };
  }
  if (membership.role !== "owner") {
    return { error: "Only the store owner can change notification settings" };
  }

  const parsed = notificationSettingsSchema.safeParse({
    criticalDays: formData.get("criticalDays"),
    normalDays: formData.get("normalDays"),
    advanceDays: formData.get("advanceDays"),
    longTermDays: formData.get("longTermDays"),
    emailEnabled: formData.get("emailEnabled"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createClient();
  const { error } = await supabase
    .from("notification_settings")
    .update({
      critical_days: parsed.data.criticalDays,
      normal_days: parsed.data.normalDays,
      advance_days: parsed.data.advanceDays,
      long_term_days: parsed.data.longTermDays,
      email_enabled: parsed.data.emailEnabled,
    })
    .eq("store_id", membership.store_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/settings");
  return { success: true };
}
