"use client";

import { useFormState, useFormStatus } from "react-dom";
import { updateNotificationSettings } from "@/lib/actions/notifications";

export type NotificationSettingsValues = {
  criticalDays: number;
  normalDays: number;
  advanceDays: number;
  longTermDays: number;
  emailEnabled: boolean;
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-blue-600 px-4 py-2 text-sm font-medium disabled:opacity-50"
    >
      {pending ? "Saving..." : "Save settings"}
    </button>
  );
}

export function NotificationSettingsForm({
  defaultValues,
  readOnly,
}: {
  defaultValues: NotificationSettingsValues;
  readOnly: boolean;
}) {
  const [state, formAction] = useFormState(updateNotificationSettings, null);

  return (
    <form action={formAction} className="max-w-md space-y-4">
      {state?.error && <p className="text-sm text-red-400">{state.error}</p>}
      {state?.success && (
        <p className="text-sm text-green-400">Settings saved.</p>
      )}
      {readOnly && (
        <p className="text-sm text-gray-500">
          Only the store owner can change these settings.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="criticalDays">
            Critical alert (days before)
          </label>
          <input
            id="criticalDays"
            name="criticalDays"
            type="number"
            min={0}
            defaultValue={defaultValues.criticalDays}
            disabled={readOnly}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm disabled:opacity-50"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="normalDays">
            Normal alert (days before)
          </label>
          <input
            id="normalDays"
            name="normalDays"
            type="number"
            min={0}
            defaultValue={defaultValues.normalDays}
            disabled={readOnly}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm disabled:opacity-50"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="advanceDays">
            Advance alert (days before)
          </label>
          <input
            id="advanceDays"
            name="advanceDays"
            type="number"
            min={0}
            defaultValue={defaultValues.advanceDays}
            disabled={readOnly}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm disabled:opacity-50"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="longTermDays">
            Long-term alert (days before)
          </label>
          <input
            id="longTermDays"
            name="longTermDays"
            type="number"
            min={0}
            defaultValue={defaultValues.longTermDays}
            disabled={readOnly}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm disabled:opacity-50"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-300">
        <input
          type="checkbox"
          name="emailEnabled"
          defaultChecked={defaultValues.emailEnabled}
          disabled={readOnly}
        />
        Send daily email digest to the store owner
      </label>

      {!readOnly && <SubmitButton />}
    </form>
  );
}
