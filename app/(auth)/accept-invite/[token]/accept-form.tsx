"use client";

import { useFormState, useFormStatus } from "react-dom";
import { acceptInvite } from "@/lib/actions/invites";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded bg-blue-600 py-2 text-sm font-medium disabled:opacity-50"
    >
      {pending ? "Joining..." : "Accept invite"}
    </button>
  );
}

export function AcceptInviteForm({ token }: { token: string }) {
  const [state, formAction] = useFormState(acceptInvite, null);

  return (
    <form action={formAction} className="space-y-3">
      <input type="hidden" name="token" value={token} />
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <SubmitButton />
    </form>
  );
}
