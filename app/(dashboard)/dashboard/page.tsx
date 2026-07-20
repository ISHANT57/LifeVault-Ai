import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { summarizeInventory, type ExpiryBucket } from "@/lib/expiry";

type Tone = {
  value: string;
  chip: string;
  bar: string;
};

const TONES: Record<"total" | "low-stock" | ExpiryBucket, Tone> = {
  total: { value: "text-foreground", chip: "bg-primary/15 text-primary", bar: "bg-primary" },
  expired: { value: "text-red-400", chip: "bg-red-500/15 text-red-400", bar: "bg-red-500" },
  critical: { value: "text-orange-400", chip: "bg-orange-500/15 text-orange-400", bar: "bg-orange-500" },
  soon: { value: "text-yellow-400", chip: "bg-yellow-500/15 text-yellow-400", bar: "bg-yellow-500" },
  ok: { value: "text-emerald-400", chip: "bg-emerald-500/15 text-emerald-400", bar: "bg-emerald-500" },
  "low-stock": { value: "text-orange-400", chip: "bg-orange-500/15 text-orange-400", bar: "bg-orange-500" },
};

function StatIcon({ path }: { path: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

export default async function DashboardPage() {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  const supabase = createClient();
  const { data } = await supabase
    .from("inventory_items")
    .select("expiry_date, price, quantity, reorder_threshold")
    .eq("store_id", membership.store_id)
    .eq("status", "active");

  const today = new Date();
  const rows = data ?? [];
  const { counts, value, total } = summarizeInventory(rows, today);
  const atRiskValue = value.critical + value.soon;
  const lowStockCount = rows.filter(
    (r) => r.quantity != null && r.reorder_threshold != null && r.quantity <= r.reorder_threshold,
  ).length;
  const money = (n: number) =>
    "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

  const cards: {
    key: "total" | "low-stock" | ExpiryBucket;
    label: string;
    sub: string;
    value: number;
    href: string;
    icon: string;
  }[] = [
    {
      key: "total",
      label: "Active items",
      sub: "Currently tracked",
      value: total,
      href: "/inventory?filter=all",
      icon: "M21 8V21H3V8 M1 3h22v5H1z",
    },
    {
      key: "expired",
      label: "Expired",
      sub: "Remove or dispose",
      value: counts.expired,
      href: "/inventory?filter=expired",
      icon: "M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z M12 9v4 M12 17h.01",
    },
    {
      key: "critical",
      label: "Critical",
      sub: "Today or tomorrow",
      value: counts.critical,
      href: "/inventory?filter=critical",
      icon: "M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z M12 6v6l4 2",
    },
    {
      key: "soon",
      label: "Expiring soon",
      sub: "Within 7 days",
      value: counts.soon,
      href: "/inventory?filter=soon",
      icon: "M8 2v4 M16 2v4 M3 10h18 M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z",
    },
    {
      key: "low-stock",
      label: "Low stock",
      sub: "At or below reorder point",
      value: lowStockCount,
      href: "/inventory?filter=low-stock",
      icon: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z M3.27 6.96 12 12.01l8.73-5.05 M12 22.08V12",
    },
  ];

  const bucketLegend: { key: ExpiryBucket; label: string; count: number }[] = [
    { key: "expired", label: "Expired", count: counts.expired },
    { key: "critical", label: "Critical", count: counts.critical },
    { key: "soon", label: "Soon", count: counts.soon },
    { key: "ok", label: "Healthy", count: counts.ok },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Today&apos;s expiry summary for this store.
          </p>
        </div>
        <Link href="/scan" className="btn">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          Add item
        </Link>
      </div>

      {atRiskValue + value.expired > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="card border-orange-500/25 bg-orange-500/[0.06] p-6">
            <p className="text-sm font-medium text-orange-300">
              Value at risk — next 7 days
            </p>
            <p className="mt-2 text-3xl font-semibold text-orange-400">
              {money(atRiskValue)}
            </p>
            <p className="mt-1 text-xs text-muted">
              Sell or discount these before they expire to recover it.
            </p>
          </div>
          <div className="card border-red-500/25 bg-red-500/[0.06] p-6">
            <p className="text-sm font-medium text-red-300">
              Already expired — write-off
            </p>
            <p className="mt-2 text-3xl font-semibold text-red-400">
              {money(value.expired)}
            </p>
            <p className="mt-1 text-xs text-muted">
              Stock past its date still sitting in inventory.
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => {
          const tone = TONES[c.key];
          return (
            <Link key={c.key} href={c.href} className="card card-hover group p-5">
              <div className="flex items-start justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${tone.chip}`}>
                  <StatIcon path={c.icon} />
                </span>
                <svg className="text-muted opacity-0 transition-opacity group-hover:opacity-100" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17L17 7M7 7h10v10" />
                </svg>
              </div>
              <p className={`mt-4 text-3xl font-semibold ${tone.value}`}>{c.value}</p>
              <p className="mt-1 text-sm font-medium text-foreground">{c.label}</p>
              <p className="text-xs text-muted">{c.sub}</p>
            </Link>
          );
        })}
      </div>

      {total > 0 ? (
        <div className="card p-6">
          <h2 className="text-sm font-semibold text-foreground">Inventory health</h2>
          <p className="mt-1 text-xs text-muted">
            Distribution of {total} active {total === 1 ? "item" : "items"} by expiry status.
          </p>
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-surface-hover">
            {bucketLegend.map((b) =>
              b.count > 0 ? (
                <div
                  key={b.key}
                  className={TONES[b.key].bar}
                  style={{ width: `${(b.count / total) * 100}%` }}
                  title={`${b.label}: ${b.count}`}
                />
              ) : null,
            )}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {bucketLegend.map((b) => (
              <div key={b.key} className="flex items-center gap-2 text-sm">
                <span className={`h-2.5 w-2.5 rounded-full ${TONES[b.key].bar}`} />
                <span className="text-muted">{b.label}</span>
                <span className="font-medium text-foreground">{b.count}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="card flex flex-col items-center justify-center gap-3 p-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/15 text-primary">
            <StatIcon path="M21 8V21H3V8 M1 3h22v5H1z" />
          </span>
          <div>
            <p className="font-medium text-foreground">No inventory yet</p>
            <p className="mt-1 text-sm text-muted">
              Scan a product or add an item to start tracking expiry dates.
            </p>
          </div>
          <Link href="/scan" className="btn mt-1">
            Scan your first item
          </Link>
        </div>
      )}
    </div>
  );
}
