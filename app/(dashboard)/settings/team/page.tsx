import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentStoreMembership } from "@/lib/store";
import { InviteForm } from "./invite-form";
import { TeamMemberActions } from "./team-member-actions";

export default async function TeamPage() {
  const membership = await getCurrentStoreMembership();
  if (!membership) {
    redirect("/onboarding");
  }

  const supabase = createClient();

  const [{ data: members }, { data: invites }] = await Promise.all([
    supabase
      .from("store_members")
      .select("id, user_id, role, profiles(full_name, email)")
      .eq("store_id", membership.store_id),
    supabase
      .from("invites")
      .select("id, email, role, status, created_at")
      .eq("store_id", membership.store_id)
      .eq("status", "pending"),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Team</h1>
        <p className="mt-1 text-gray-400">
          Manage who has access to this store.
        </p>
      </div>

      {membership.role === "owner" && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Invite staff</h2>
          <InviteForm storeId={membership.store_id} />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-lg font-medium">Members</h2>
        <ul className="divide-y divide-gray-800 rounded border border-gray-800">
          {members?.map((m) => {
            const profile = m.profiles as unknown as {
              full_name: string | null;
              email: string;
            } | null;
            return (
              <li
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
              >
                <div>
                  <span>{profile?.full_name || profile?.email}</span>
                  <span className="ml-2 text-gray-400">{m.role}</span>
                </div>
                {membership.role === "owner" && (
                  <TeamMemberActions
                    storeId={membership.store_id}
                    memberUserId={m.user_id}
                    role={m.role}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </section>

      {invites && invites.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-medium">Pending invites</h2>
          <ul className="divide-y divide-gray-800 rounded border border-gray-800">
            {invites.map((i) => (
              <li
                key={i.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <span>{i.email}</span>
                <span className="text-gray-400">{i.role} · pending</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
