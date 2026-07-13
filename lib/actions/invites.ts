"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { inviteSchema } from "@/lib/validations/auth";

export async function createInvite(
  _prevState: { error?: string; success?: boolean } | null,
  formData: FormData,
) {
  const parsed = inviteSchema.safeParse({
    storeId: formData.get("storeId"),
    email: formData.get("email"),
    role: formData.get("role") ?? "staff",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createClient();
  const { error } = await supabase.rpc("create_invite", {
    p_store_id: parsed.data.storeId,
    p_email: parsed.data.email,
    p_role: parsed.data.role,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/settings/team");
  return { success: true };
}

export async function acceptInvite(
  _prevState: { error: string } | null,
  formData: FormData,
) {
  const token = formData.get("token");
  if (typeof token !== "string" || !token) {
    return { error: "Missing invite token" };
  }

  const supabase = createClient();
  const { error } = await supabase.rpc("accept_invite", { p_token: token });

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}
