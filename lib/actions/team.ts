"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

type SupabaseClient = ReturnType<typeof createClient>;

async function requireOwner(storeId: string) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Not authenticated");
  }

  const { data: membership } = await supabase
    .from("store_members")
    .select("role")
    .eq("store_id", storeId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!membership || membership.role !== "owner") {
    throw new Error("Only the store owner can manage team members");
  }

  return { supabase, currentUserId: user.id };
}

async function countOwners(supabase: SupabaseClient, storeId: string) {
  const { count } = await supabase
    .from("store_members")
    .select("id", { count: "exact", head: true })
    .eq("store_id", storeId)
    .eq("role", "owner");
  return count ?? 0;
}

export async function removeMember(storeId: string, memberUserId: string) {
  const { supabase, currentUserId } = await requireOwner(storeId);

  const { data: target } = await supabase
    .from("store_members")
    .select("role")
    .eq("store_id", storeId)
    .eq("user_id", memberUserId)
    .maybeSingle();

  if (target?.role === "owner") {
    if (memberUserId === currentUserId) {
      throw new Error(
        "You cannot remove yourself as the owner. Promote another member first.",
      );
    }
    if ((await countOwners(supabase, storeId)) <= 1) {
      throw new Error("Cannot remove the last owner of a store");
    }
  }

  const { error } = await supabase
    .from("store_members")
    .delete()
    .eq("store_id", storeId)
    .eq("user_id", memberUserId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/settings/team");
}

export async function changeRole(
  storeId: string,
  memberUserId: string,
  role: "owner" | "staff",
) {
  const { supabase } = await requireOwner(storeId);

  if (role === "staff") {
    const { data: target } = await supabase
      .from("store_members")
      .select("role")
      .eq("store_id", storeId)
      .eq("user_id", memberUserId)
      .maybeSingle();

    if (
      target?.role === "owner" &&
      (await countOwners(supabase, storeId)) <= 1
    ) {
      throw new Error("Cannot demote the last owner of a store");
    }
  }

  const { error } = await supabase
    .from("store_members")
    .update({ role })
    .eq("store_id", storeId)
    .eq("user_id", memberUserId);

  if (error) {
    throw new Error(error.message);
  }

  revalidatePath("/settings/team");
}
