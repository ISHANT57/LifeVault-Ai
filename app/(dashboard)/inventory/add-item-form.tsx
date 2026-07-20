"use client";

import { useFormState } from "react-dom";
import { createInventoryItem } from "@/lib/actions/items";
import { ItemFormFields, ItemFormSubmitButton } from "./item-form-fields";

export function AddItemForm() {
  const [state, formAction] = useFormState(createInventoryItem, null);

  return (
    <form action={formAction} className="space-y-3">
      {state?.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
      <ItemFormFields />
      <ItemFormSubmitButton label="Add item" pendingLabel="Adding..." />
    </form>
  );
}
