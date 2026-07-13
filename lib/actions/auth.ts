"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { onboardingSchema } from "@/lib/validations/auth";

export async function createOrganizationAndStore(
  _prevState: { error: string } | null,
  formData: FormData,
) {
  const parsed = onboardingSchema.safeParse({
    orgName: formData.get("orgName"),
    storeName: formData.get("storeName"),
    vertical: formData.get("vertical") || undefined,
    address: formData.get("address") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = createClient();
  const { error } = await supabase.rpc("create_organization_and_store", {
    p_org_name: parsed.data.orgName,
    p_store_name: parsed.data.storeName,
    p_vertical: parsed.data.vertical,
    p_address: parsed.data.address ?? null,
  });

  if (error) {
    return { error: error.message };
  }

  redirect("/dashboard");
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
