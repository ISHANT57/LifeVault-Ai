import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { getExpiryBucket, type ExpiryBucket } from "@/lib/expiry";

export default async function DashboardPage() {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("inventory_items")
    .select("expiry_date")
    .eq("store_id", membership.store_id)
    .eq("status", "active");

  const today = new Date();
  const counts: Record<ExpiryBucket, number> = {
    expired: 0,
    critical: 0,
    soon: 0,
    ok: 0,
  };
  for (const item of data ?? []) {
    counts[getExpiryBucket(item.expiry_date, today)]++;
  }
  const total = (data ?? []).length;

  const cards: {
    label: string;
    value: number;
    href: string;
    tone?: string;
  }[] = [
    { label: "Total active items", value: total, href: "/inventory?filter=all" },
    {
      label: "Expired",
      value: counts.expired,
      href: "/inventory?filter=expired",
      tone: "text-red-400",
    },
    {
      label: "Critical (today/tomorrow)",
      value: counts.critical,
      href: "/inventory?filter=critical",
      tone: "text-orange-400",
    },
    {
      label: "Expiring soon (7 days)",
      value: counts.soon,
      href: "/inventory?filter=soon",
      tone: "text-yellow-400",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <p className="mt-1 text-gray-400">Today&apos;s summary for this store.</p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className="rounded border border-gray-800 p-4 hover:border-gray-700"
          >
            <p className="text-sm text-gray-400">{c.label}</p>
            <p className={`mt-1 text-3xl font-semibold ${c.tone ?? ""}`}>
              {c.value}
            </p>
          </Link>
        ))}
      </div>
      {total === 0 && (
        <p className="text-gray-400">
          No inventory yet.{" "}
          <Link href="/inventory" className="text-blue-400 hover:underline">
            Add your first item
          </Link>
          .
        </p>
      )}
    </div>
  );
}
