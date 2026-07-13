"use client";

import { useFormStatus } from "react-dom";

export type ItemFormValues = {
  productName?: string;
  batchNumber?: string;
  mfgDate?: string;
  expiryDate?: string;
  quantity?: string;
  unit?: string;
};

export function ItemFormFields({
  defaultValues,
}: {
  defaultValues?: ItemFormValues;
}) {
  return (
    <>
      <div className="space-y-1">
        <label className="text-sm text-gray-300" htmlFor="productName">
          Product name
        </label>
        <input
          id="productName"
          name="productName"
          type="text"
          defaultValue={defaultValues?.productName}
          required
          className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="batchNumber">
            Batch number
          </label>
          <input
            id="batchNumber"
            name="batchNumber"
            type="text"
            defaultValue={defaultValues?.batchNumber}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="mfgDate">
            Mfg date
          </label>
          <input
            id="mfgDate"
            name="mfgDate"
            type="date"
            defaultValue={defaultValues?.mfgDate}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="expiryDate">
            Expiry date
          </label>
          <input
            id="expiryDate"
            name="expiryDate"
            type="date"
            defaultValue={defaultValues?.expiryDate}
            required
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="quantity">
            Qty
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            step="any"
            defaultValue={defaultValues?.quantity}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm text-gray-300" htmlFor="unit">
            Unit
          </label>
          <input
            id="unit"
            name="unit"
            type="text"
            placeholder="strips"
            defaultValue={defaultValues?.unit}
            className="w-full rounded border border-gray-700 bg-gray-900 px-3 py-2 text-sm"
          />
        </div>
      </div>
    </>
  );
}

export function ItemFormSubmitButton({
  label,
  pendingLabel,
}: {
  label: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded bg-blue-600 px-4 py-2 text-sm font-medium disabled:opacity-50"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}
