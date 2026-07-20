import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { DashboardShell } from "./shell";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const membership = await getCurrentStoreMembership();

  if (!membership) {
    redirect("/onboarding");
  }

  const store = membership.stores as unknown as {
    name: string;
    vertical: string;
  } | null;
  const verticalLabel =
    store?.vertical === "grocery" ? "Grocery" : "Pharmacy";

  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("store_id", membership.store_id)
    .is("read_at", null);

  return (
    <DashboardShell
      storeName={store?.name}
      verticalLabel={verticalLabel}
      unreadCount={unreadCount ?? 0}
    >
      {children}
    </DashboardShell>
  );
}
