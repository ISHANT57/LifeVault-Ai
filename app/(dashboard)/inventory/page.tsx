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
};

const FILTERS: { key: ExpiryBucket | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "expired", label: "Expired" },
  { key: "critical", label: "Critical" },
  { key: "soon", label: "Expiring soon" },
  { key: "ok", label: "OK" },
];

const BUCKET_BADGE: Record<ExpiryBucket, string> = {
  expired: "rounded bg-red-900 px-2 py-0.5 text-red-300",
  critical: "rounded bg-orange-900 px-2 py-0.5 text-orange-300",
  soon: "rounded bg-yellow-900 px-2 py-0.5 text-yellow-300",
  ok: "rounded bg-green-900 px-2 py-0.5 text-green-300",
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
    .select("id, product_name, batch_number, expiry_date, quantity, unit")
    .eq("store_id", membership.store_id)
    .eq("status", "active")
    .order("expiry_date", { ascending: true });

  if (searchParams.q) {
    query = query.ilike("product_name", `%${searchParams.q}%`);
  }

  const { data } = await query;
  const rows = (data ?? []) as InventoryItemRow[];
  const today = new Date();
  const activeFilter = (searchParams.filter as ExpiryBucket | "all") || "all";

  const filtered =
    activeFilter === "all"
      ? rows
      : rows.filter(
          (item) => getExpiryBucket(item.expiry_date, today) === activeFilter,
        );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Inventory</h1>
        <p className="mt-1 text-gray-400">
          Everything currently tracked at this store.
        </p>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-medium">Add item</h2>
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
              placeholder="Search by product name"
              className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
            />
          </form>
          <div className="flex flex-wrap gap-2 text-sm">
            {FILTERS.map((f) => (
              <Link
                key={f.key}
                href={`/inventory?filter=${f.key}${
                  searchParams.q ? `&q=${encodeURIComponent(searchParams.q)}` : ""
                }`}
                className={`rounded px-3 py-1 ${
                  activeFilter === f.key
                    ? "bg-blue-600"
                    : "bg-gray-800 text-gray-300"
                }`}
              >
                {f.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded border border-gray-800">
          <table className="w-full text-sm">
            <thead className="bg-gray-900 text-left text-gray-400">
              <tr>
                <th className="px-4 py-2">Product</th>
                <th className="px-4 py-2">Batch</th>
                <th className="px-4 py-2">Expiry</th>
                <th className="px-4 py-2">Qty</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {filtered.map((item) => {
                const bucket = getExpiryBucket(item.expiry_date, today);
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-2">{item.product_name}</td>
                    <td className="px-4 py-2 text-gray-400">
                      {item.batch_number ?? "—"}
                    </td>
                    <td className="px-4 py-2">{item.expiry_date}</td>
                    <td className="px-4 py-2 text-gray-400">
                      {item.quantity ?? "—"} {item.unit ?? ""}
                    </td>
                    <td className="px-4 py-2">
                      <span className={BUCKET_BADGE[bucket]}>
                        {EXPIRY_BUCKET_LABEL[bucket]}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-right">
                      <Link
                        href={`/inventory/${item.id}`}
                        className="text-blue-400 hover:underline"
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
                    colSpan={6}
                    className="px-4 py-6 text-center text-gray-500"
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
