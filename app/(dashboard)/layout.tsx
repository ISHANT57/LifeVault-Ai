import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { DashboardNav } from "./nav";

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

  const storeName = (
    membership.stores as unknown as { name: string } | null
  )?.name;

  const { count: unreadCount } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("store_id", membership.store_id)
    .is("read_at", null);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="flex items-center justify-between border-b border-gray-800 px-4 py-4 sm:px-6">
        <div className="min-w-0">
          <span className="text-lg font-semibold">LifeVault AI</span>
          {storeName && (
            <span className="ml-3 truncate text-sm text-gray-400">
              {storeName}
            </span>
          )}
        </div>
        <DashboardNav unreadCount={unreadCount ?? 0} />
      </header>
      <main className="p-4 sm:p-6">{children}</main>
    </div>
  );
}
