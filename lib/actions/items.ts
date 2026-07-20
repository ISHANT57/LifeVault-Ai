"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { itemSchema } from "@/lib/validations/items";

function parseItemForm(formData: FormData) {
  return itemSchema.safeParse({
    productName: formData.get("productName"),
    batchNumber: formData.get("batchNumber") || undefined,
    mfgDate: formData.get("mfgDate") || undefined,
    expiryDate: formData.get("expiryDate"),
    quantity: formData.get("quantity") || undefined,
    unit: formData.get("unit") || undefined,
    location: formData.get("location") || undefined,
    price: formData.get("price") || undefined,
    reorderThreshold: formData.get("reorderThreshold") || undefined,
  });
}

export async function createInventoryItem(
  _prevState: { error?: string } | null,
  formData: FormData,
) {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    return { error: "No store found for this account" };
  }

  const parsed = parseItemForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("inventory_items").insert({
    store_id: membership.store_id,
    product_name: parsed.data.productName,
    batch_number: parsed.data.batchNumber || null,
    mfg_date: parsed.data.mfgDate || null,
    expiry_date: parsed.data.expiryDate,
    quantity: parsed.data.quantity ?? null,
    unit: parsed.data.unit || null,
    location: parsed.data.location || null,
    price: parsed.data.price ?? null,
    reorder_threshold: parsed.data.reorderThreshold ?? null,
    source: "manual",
    created_by: user!.id,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/inventory");
}

export async function updateInventoryItem(
  itemId: string,
  _prevState: { error?: string } | null,
  formData: FormData,
) {
  const parsed = parseItemForm(formData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createClient();
  const { error } = await supabase
    .from("inventory_items")
    .update({
      product_name: parsed.data.productName,
      batch_number: parsed.data.batchNumber || null,
      mfg_date: parsed.data.mfgDate || null,
      expiry_date: parsed.data.expiryDate,
      quantity: parsed.data.quantity ?? null,
      unit: parsed.data.unit || null,
      location: parsed.data.location || null,
      price: parsed.data.price ?? null,
      reorder_threshold: parsed.data.reorderThreshold ?? null,
    })
    .eq("id", itemId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/inventory");
  revalidatePath(`/inventory/${itemId}`);
  revalidatePath("/dashboard");
  redirect("/inventory");
}

export async function setItemStatus(
  itemId: string,
  status: "active" | "sold" | "disposed",
) {
  const supabase = createClient();
  const { error } = await supabase
    .from("inventory_items")
    .update({ status })
    .eq("id", itemId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/inventory");
  revalidatePath(`/inventory/${itemId}`);
  revalidatePath("/dashboard");
}

export async function deleteInventoryItem(itemId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from("inventory_items")
    .delete()
    .eq("id", itemId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/inventory");
  revalidatePath("/dashboard");
  redirect("/inventory");
}
