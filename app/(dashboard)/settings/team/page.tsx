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
        <h1 className="text-2xl font-semibold tracking-tight">Team</h1>
        <p className="mt-1 text-sm text-muted">
          Manage who has access to this store.
        </p>
      </div>

      {membership.role === "owner" && (
        <section className="card space-y-3 p-5">
          <h2 className="text-sm font-semibold text-foreground">Invite staff</h2>
          <InviteForm storeId={membership.store_id} />
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Members</h2>
        <ul className="card divide-y divide-border">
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
                  <span className="text-foreground">{profile?.full_name || profile?.email}</span>
                  <span className="ml-2 text-muted">{m.role}</span>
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
          <h2 className="text-sm font-semibold text-foreground">Pending invites</h2>
          <ul className="card divide-y divide-border">
            {invites.map((i) => (
              <li
                key={i.id}
                className="flex items-center justify-between px-4 py-3 text-sm"
              >
                <span className="text-foreground">{i.email}</span>
                <span className="text-muted">{i.role} · pending</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
