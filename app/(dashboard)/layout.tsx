import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { signOut } from "@/lib/actions/auth";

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
      <header className="flex items-center justify-between border-b border-gray-800 px-6 py-4">
        <div>
          <span className="text-lg font-semibold">LifeVault AI</span>
          {storeName && (
            <span className="ml-3 text-sm text-gray-400">{storeName}</span>
          )}
        </div>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/dashboard" className="text-gray-300 hover:text-white">
            Dashboard
          </Link>
          <Link href="/inventory" className="text-gray-300 hover:text-white">
            Inventory
          </Link>
          <Link href="/scan" className="text-gray-300 hover:text-white">
            Scan
          </Link>
          <Link
            href="/notifications"
            className="text-gray-300 hover:text-white"
          >
            Notifications
            {!!unreadCount && (
              <span className="ml-1 rounded-full bg-red-600 px-1.5 py-0.5 text-xs text-white">
                {unreadCount}
              </span>
            )}
          </Link>
          <Link href="/settings" className="text-gray-300 hover:text-white">
            Settings
          </Link>
          <Link
            href="/settings/team"
            className="text-gray-300 hover:text-white"
          >
            Team
          </Link>
          <form action={signOut}>
            <button type="submit" className="text-gray-400 hover:text-white">
              Sign out
            </button>
          </form>
        </nav>
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
