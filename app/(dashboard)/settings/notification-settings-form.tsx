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
    <button type="submit" disabled={pending} className="btn">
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
    <form action={formAction} className="card max-w-md space-y-4 p-5">
      {state?.error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-400">
          Settings saved.
        </p>
      )}
      {readOnly && (
        <p className="text-sm text-muted">
          Only the store owner can change these settings.
        </p>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <label className="label" htmlFor="criticalDays">
            Critical alert (days before)
          </label>
          <input
            id="criticalDays"
            name="criticalDays"
            type="number"
            min={0}
            defaultValue={defaultValues.criticalDays}
            disabled={readOnly}
            className="input disabled:opacity-50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="normalDays">
            Normal alert (days before)
          </label>
          <input
            id="normalDays"
            name="normalDays"
            type="number"
            min={0}
            defaultValue={defaultValues.normalDays}
            disabled={readOnly}
            className="input disabled:opacity-50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="advanceDays">
            Advance alert (days before)
          </label>
          <input
            id="advanceDays"
            name="advanceDays"
            type="number"
            min={0}
            defaultValue={defaultValues.advanceDays}
            disabled={readOnly}
            className="input disabled:opacity-50"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="longTermDays">
            Long-term alert (days before)
          </label>
          <input
            id="longTermDays"
            name="longTermDays"
            type="number"
            min={0}
            defaultValue={defaultValues.longTermDays}
            disabled={readOnly}
            className="input disabled:opacity-50"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-foreground">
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
