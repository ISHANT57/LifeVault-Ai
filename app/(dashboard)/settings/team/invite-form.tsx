"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createInvite } from "@/lib/actions/invites";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-blue-600 px-3 py-2 text-sm font-medium disabled:opacity-50"
    >
      {pending ? "Sending..." : "Send invite"}
    </button>
  );
}

export function InviteForm({ storeId }: { storeId: string }) {
  const [state, formAction] = useFormState(createInvite, null);

  return (
    <form action={formAction} className="flex flex-wrap items-end gap-3">
      <input type="hidden" name="storeId" value={storeId} />
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="role">
          Role
        </label>
        <select
          id="role"
          name="role"
          defaultValue="staff"
          className="rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
        >
          <option value="staff">Staff</option>
          <option value="owner">Owner</option>
        </select>
      </div>
      <SubmitButton />
      {state?.error && (
        <p className="w-full text-sm text-red-400">{state.error}</p>
      )}
      {state?.success && (
        <p className="w-full text-sm text-green-400">Invite sent.</p>
      )}
    </form>
  );
}
