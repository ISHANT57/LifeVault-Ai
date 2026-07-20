import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { EditItemForm } from "./edit-item-form";
import { ItemActions } from "./item-actions";

export default async function EditItemPage({
  params,
}: {
  params: { id: string };
}) {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  const supabase = createClient();
  const { data: item } = await supabase
    .from("inventory_items")
    .select(
      "id, product_name, batch_number, mfg_date, expiry_date, quantity, unit, location, price, reorder_threshold, status",
    )
    .eq("id", params.id)
    .maybeSingle();

  if (!item) {
    notFound();
  }

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Edit item</h1>
        <p className="mt-1 text-sm text-muted">Status: {item.status}</p>
      </div>
      <EditItemForm
        itemId={item.id}
        defaultValues={{
          productName: item.product_name,
          batchNumber: item.batch_number ?? undefined,
          mfgDate: item.mfg_date ?? undefined,
          expiryDate: item.expiry_date,
          quantity: item.quantity != null ? String(item.quantity) : undefined,
          unit: item.unit ?? undefined,
          location: item.location ?? undefined,
          price: item.price != null ? String(item.price) : undefined,
          reorderThreshold:
            item.reorder_threshold != null ? String(item.reorder_threshold) : undefined,
        }}
      />
      <ItemActions itemId={item.id} />
    </div>
  );
}
