import { createClient } from "@/lib/supabase/server";

export async function getCurrentStoreMembership() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("store_members")
    .select("store_id, role, stores(name, vertical)")
    .eq("user_id", user.id)
    .limit(1)
    .maybeSingle();

  return data;
}
