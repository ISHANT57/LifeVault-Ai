"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { itemSchema } from "@/lib/validations/items";

export async function confirmScan(
  scanId: string,
  _prevState: { error?: string } | null,
  formData: FormData,
) {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    return { error: "No store found for this account" };
  }

  const parsed = itemSchema.safeParse({
    productName: formData.get("productName"),
    batchNumber: formData.get("batchNumber") || undefined,
    mfgDate: formData.get("mfgDate") || undefined,
    expiryDate: formData.get("expiryDate"),
    quantity: formData.get("quantity") || undefined,
    unit: formData.get("unit") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: item, error: insertError } = await supabase
    .from("inventory_items")
    .insert({
      store_id: membership.store_id,
      product_name: parsed.data.productName,
      batch_number: parsed.data.batchNumber || null,
      mfg_date: parsed.data.mfgDate || null,
      expiry_date: parsed.data.expiryDate,
      quantity: parsed.data.quantity ?? null,
      unit: parsed.data.unit || null,
      source: "ai_scan",
      created_by: user!.id,
    })
    .select("id")
    .single();

  if (insertError) {
    return { error: insertError.message };
  }

  await supabase
    .from("item_scans")
    .update({ linked_item_id: item.id })
    .eq("id", scanId);

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/inventory");
}
