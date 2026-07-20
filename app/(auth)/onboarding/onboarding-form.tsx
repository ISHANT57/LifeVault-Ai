"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createOrganizationAndStore } from "@/lib/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn w-full py-2.5">
      {pending ? "Creating..." : "Create store"}
    </button>
  );
}

export function OnboardingForm() {
  const [state, formAction] = useFormState(createOrganizationAndStore, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
      <div className="space-y-1.5">
        <label className="label" htmlFor="orgName">
          Organization name
        </label>
        <input
          id="orgName"
          name="orgName"
          type="text"
          placeholder="e.g. Sharma Medicos"
          className="input"
          required
        />
      </div>
      <div className="space-y-1.5">
        <label className="label" htmlFor="storeName">
          Store name
        </label>
        <input
          id="storeName"
          name="storeName"
          type="text"
          placeholder="e.g. Sharma Medicos - MG Road"
          className="input"
          required
        />
      </div>
      <div className="space-y-1.5">
        <label className="label" htmlFor="vertical">
          Business type
        </label>
        <select id="vertical" name="vertical" defaultValue="pharmacy" className="input">
          <option value="pharmacy">Pharmacy / medical store</option>
          <option value="grocery">Grocery / kirana store</option>
        </select>
        <p className="text-xs text-muted">
          Tunes how the AI reads expiry dates and batch info for your product
          type.
        </p>
      </div>
      <div className="space-y-1.5">
        <label className="label" htmlFor="address">
          Address (optional)
        </label>
        <input id="address" name="address" type="text" className="input" />
      </div>
      <SubmitButton />
    </form>
  );
}
