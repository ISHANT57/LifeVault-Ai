"use client";

import { useFormState } from "react-dom";
import { updateInventoryItem } from "@/lib/actions/items";
import {
  ItemFormFields,
  ItemFormSubmitButton,
  type ItemFormValues,
} from "../item-form-fields";

export function EditItemForm({
  itemId,
  defaultValues,
}: {
  itemId: string;
  defaultValues: ItemFormValues;
}) {
  const action = updateInventoryItem.bind(null, itemId);
  const [state, formAction] = useFormState(action, null);

  return (
    <form action={formAction} className="card space-y-3 p-5">
      {state?.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
      <ItemFormFields defaultValues={defaultValues} />
      <ItemFormSubmitButton label="Save changes" pendingLabel="Saving..." />
    </form>
  );
}
