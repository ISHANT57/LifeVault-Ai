import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { getExpiryBucket, EXPIRY_BUCKET_LABEL, type ExpiryBucket } from "@/lib/expiry";
import { AddItemForm } from "./add-item-form";

type InventoryItemRow = {
  id: string;
  product_name: string;
  batch_number: string | null;
  expiry_date: string;
  quantity: number | null;
  unit: string | null;
  location: string | null;
  reorder_threshold: number | null;
};

function isLowStock(item: InventoryItemRow): boolean {
  return (
    item.quantity != null &&
    item.reorder_threshold != null &&
    item.quantity <= item.reorder_threshold
  );
}

type InventoryFilter = ExpiryBucket | "all" | "low-stock";

const FILTERS: { key: InventoryFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "expired", label: "Expired" },
  { key: "critical", label: "Critical" },
  { key: "soon", label: "Expiring soon" },
  { key: "ok", label: "OK" },
  { key: "low-stock", label: "Low stock" },
];

const BUCKET_BADGE: Record<ExpiryBucket, string> = {
  expired: "badge bg-red-500/15 text-red-400",
  critical: "badge bg-orange-500/15 text-orange-400",
  soon: "badge bg-yellow-500/15 text-yellow-400",
  ok: "badge bg-emerald-500/15 text-emerald-400",
};

export default async function InventoryPage({
  searchParams,
}: {
  searchParams: { q?: string; filter?: string };
}) {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  const supabase = createClient();
  let query = supabase
    .from("inventory_items")
    .select(
      "id, product_name, batch_number, expiry_date, quantity, unit, location, reorder_threshold",
    )
    .eq("store_id", membership.store_id)
    .eq("status", "active")
    .order("expiry_date", { ascending: true });

  if (searchParams.q) {
    const term = `%${searchParams.q}%`;
    query = query.or(`product_name.ilike.${term},location.ilike.${term}`);
  }

  const { data } = await query;
  const rows = (data ?? []) as InventoryItemRow[];
  const today = new Date();
  const activeFilter = (searchParams.filter as InventoryFilter) || "all";

  const filtered =
    activeFilter === "all"
      ? rows
      : activeFilter === "low-stock"
        ? rows.filter(isLowStock)
        : rows.filter(
            (item) => getExpiryBucket(item.expiry_date, today) === activeFilter,
          );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Inventory</h1>
        <p className="mt-1 text-sm text-muted">
          Everything currently tracked at this store.
        </p>
      </div>

      <section className="card p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Add item</h2>
        <AddItemForm />
      </section>

      <section className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <form className="min-w-[200px] flex-1" method="get">
            <input type="hidden" name="filter" value={activeFilter} />
            <input
              type="text"
              name="q"
              defaultValue={searchParams.q}
              placeholder="Search by product name or location"
              className="input"
            />
          </form>
          <div className="flex flex-wrap gap-2 text-sm">
            {FILTERS.map((f) => (
              <Link
                key={f.key}
                href={`/inventory?filter=${f.key}${
                  searchParams.q ? `&q=${encodeURIComponent(searchParams.q)}` : ""
                }`}
                className={
                  activeFilter === f.key
                    ? "rounded-lg bg-primary px-3 py-1.5 text-primary-foreground"
                    : "rounded-lg bg-surface-hover px-3 py-1.5 text-muted transition-colors hover:text-foreground"
                }
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-hover text-left text-muted">
              <tr>
                <th className="px-4 py-2 font-medium">Product</th>
                <th className="px-4 py-2 font-medium">Batch</th>
                <th className="px-4 py-2 font-medium">Location</th>
                <th className="px-4 py-2 font-medium">Expiry</th>
                <th className="px-4 py-2 font-medium">Qty</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((item) => {
                const bucket = getExpiryBucket(item.expiry_date, today);
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-2 text-foreground">{item.product_name}</td>
                    <td className="px-4 py-2 text-muted">
                      {item.batch_number ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-muted">
                      {item.location ?? "—"}
                    </td>
                    <td className="px-4 py-2 text-foreground">{item.expiry_date}</td>
                    <td className="px-4 py-2 text-muted">
                      {item.quantity ?? "—"} {item.unit ?? ""}
                      {isLowStock(item) && (
                        <span className="badge ml-2 bg-orange-500/15 text-orange-400">
                          Low stock
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2">
                      <span className={BUCKET_BADGE[bucket]}>
                        {EXPIRY_BUCKET_LABEL[bucket]}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <Link
                        href={`/inventory/${item.id}`}
                        className="font-medium text-primary hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-6 text-center text-muted"
                  >
                    No items match.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
