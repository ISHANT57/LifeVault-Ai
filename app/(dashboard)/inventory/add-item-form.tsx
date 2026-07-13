"use client";

import { useFormState } from "react-dom";
import { createInventoryItem } from "@/lib/actions/items";
import { ItemFormFields, ItemFormSubmitButton } from "./item-form-fields";

export function AddItemForm() {
  const [state, formAction] = useFormState(createInventoryItem, null);

  return (
    <form
      action={formAction}
      className="space-y-3 rounded border border-gray-800 p-4"
    >
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      <ItemFormFields />
      <ItemFormSubmitButton label="Add item" pendingLabel="Adding..." />
    </form>
  );
}
