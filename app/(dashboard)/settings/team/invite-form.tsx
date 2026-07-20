"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createInvite } from "@/lib/actions/invites";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn">
      {pending ? "Sending..." : "Send invite"}
    </button>
  );
}

export function InviteForm({ storeId }: { storeId: string }) {
  const [state, formAction] = useFormState(createInvite, null);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="storeId" value={storeId} />
      <div className="space-y-1.5">
        <label className="label" htmlFor="email">
          Email
        </label>
        <input id="email" name="email" type="email" required className="input" />
      </div>
      <div className="space-y-1.5">
        <label className="label" htmlFor="role">
          Role
        </label>
        <select id="role" name="role" defaultValue="staff" className="input">
          <option value="staff">Staff</option>
          <option value="owner">Owner</option>
        </select>
      </div>
      <SubmitButton />
      {state?.error && (
        <p className="w-full text-sm text-red-400">{state.error}</p>
      )}
      {state?.success && (
        <p className="w-full text-sm text-emerald-400">Invite sent.</p>
      )}
    </form>
  );
}
