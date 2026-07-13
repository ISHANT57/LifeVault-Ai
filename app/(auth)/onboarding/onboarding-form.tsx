"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createOrganizationAndStore } from "@/lib/actions/auth";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="w-full rounded bg-blue-600 py-2 text-sm font-medium disabled:opacity-50"
    >
      {pending ? "Creating..." : "Create store"}
    </button>
  );
}

export function OnboardingForm() {
  const [state, formAction] = useFormState(createOrganizationAndStore, null);

  return (
    <form action={formAction} className="space-y-4">
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="orgName">
          Organization name
        </label>
        <input
          id="orgName"
          name="orgName"
          type="text"
          placeholder="e.g. Sharma Medicos"
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          required
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="storeName">
          Store name
        </label>
        <input
          id="storeName"
          name="storeName"
          type="text"
          placeholder="e.g. Sharma Medicos - MG Road"
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          required
        />
      </div>
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="vertical">
          Business type
        </label>
        <select
          id="vertical"
          name="vertical"
          defaultValue="pharmacy"
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
        >
          <option value="pharmacy">Pharmacy / medical store</option>
          <option value="grocery">Grocery / kirana store</option>
        </select>
        <p className="text-xs text-gray-500">
          Tunes how the AI reads expiry dates and batch info for your product
          type.
        </p>
      </div>
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="address">
          Address (optional)
        </label>
        <input
          id="address"
          name="address"
          type="text"
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
        />
      </div>
      <SubmitButton />
    </form>
  );
}
