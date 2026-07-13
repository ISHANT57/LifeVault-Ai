import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { AcceptInviteForm } from "./accept-form";

type InvitePreview = {
  store_name: string;
  role: "owner" | "staff";
  email: string;
  status: "pending" | "accepted" | "expired";
  expires_at: string;
};

export default async function AcceptInvitePage({
  params,
}: {
  params: { token: string };
}) {
  const supabase = createClient();
  const { data: invite, error } = await supabase
    .rpc("get_invite_by_token", { p_token: params.token })
    .maybeSingle<InvitePreview>();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (error || !invite) {
    return (
      <div className="space-y-2 text-center">
        <h1 className="text-xl font-semibold">Invite not found</h1>
        <p className="text-sm text-gray-400">
          This invite link is invalid. Ask the store owner to send a new
          one.
        </p>
      </div>
    );
  }

  if (invite.status !== "pending") {
    return (
      <div className="space-y-2 text-center">
        <h1 className="text-xl font-semibold">Invite no longer valid</h1>
        <p className="text-sm text-gray-400">
          This invite has already been {invite.status}.
        </p>
      </div>
    );
  }

  const redirectTarget = `/accept-invite/${params.token}`;

  return (
    <div className="space-y-4 text-center">
      <div>
        <h1 className="text-xl font-semibold">Join {invite.store_name}</h1>
        <p className="text-sm text-gray-400">
          You&apos;ve been invited as {invite.role} to join{" "}
          {invite.store_name} ({invite.email}).
        </p>
      </div>
      {user ? (
        user.email?.toLowerCase() === invite.email ? (
          <AcceptInviteForm token={params.token} />
        ) : (
          <p className="text-sm text-red-400">
            You&apos;re logged in as {user.email}, but this invite was sent
            to {invite.email}. Log out and sign in with the invited email to
            accept.
          </p>
        )
      ) : (
        <div className="space-y-2">
          <Link
            href={`/signup?redirect=${encodeURIComponent(redirectTarget)}`}
            className="block w-full rounded bg-blue-600 py-2 text-sm font-medium"
          >
            Sign up to accept
          </Link>
          <Link
            href={`/login?redirect=${encodeURIComponent(redirectTarget)}`}
            className="block text-sm text-blue-400 hover:underline"
          >
            Already have an account? Log in
          </Link>
        </div>
      )}
    </div>
  );
}
