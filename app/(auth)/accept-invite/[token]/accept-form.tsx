"use client";

import { useFormState, useFormStatus } from "react-dom";
import { acceptInvite } from "@/lib/actions/invites";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn w-full py-2.5">
      {pending ? "Joining..." : "Accept invite"}
    </button>
  );
}

export function AcceptInviteForm({ token }: { token: string }) {
  const [state, formAction] = useFormState(acceptInvite, null);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      {state?.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
