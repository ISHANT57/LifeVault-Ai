import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { NotificationSettingsForm } from "./notification-settings-form";

export default async function SettingsPage() {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  const supabase = createClient();
  const { data: settings } = await supabase
    .from("notification_settings")
    .select("critical_days, normal_days, advance_days, long_term_days, email_enabled")
    .eq("store_id", membership.store_id)
    .maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Notification settings</h1>
        <p className="mt-1 text-sm text-muted">
          Control how many days before expiry each alert tier fires.
        </p>
      </div>
      <NotificationSettingsForm
        readOnly={membership.role !== "owner"}
        defaultValues={{
          criticalDays: settings?.critical_days ?? 1,
          normalDays: settings?.normal_days ?? 3,
          advanceDays: settings?.advance_days ?? 7,
          longTermDays: settings?.long_term_days ?? 30,
          emailEnabled: settings?.email_enabled ?? true,
        }}
      />
    </div>
  );
}
