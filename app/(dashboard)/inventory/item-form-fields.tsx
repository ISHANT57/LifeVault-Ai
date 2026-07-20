"use client";

import { useFormStatus } from "react-dom";

export type ItemFormValues = {
  productName?: string;
  batchNumber?: string;
  mfgDate?: string;
  expiryDate?: string;
  quantity?: string;
  unit?: string;
  location?: string;
  price?: string;
  reorderThreshold?: string;
};

export function ItemFormFields({
  defaultValues,
}: {
  defaultValues?: ItemFormValues;
}) {
  return (
    <>
      <div className="space-y-1.5">
        <label className="label" htmlFor="productName">
          Product name
        </label>
        <input
          id="productName"
          name="productName"
          type="text"
          defaultValue={defaultValues?.productName}
          required
          className="input"
        />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="label" htmlFor="batchNumber">
            Batch number
          </label>
          <input
            id="batchNumber"
            name="batchNumber"
            type="text"
            defaultValue={defaultValues?.batchNumber}
            className="input"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="mfgDate">
            Mfg date
          </label>
          <input
            id="mfgDate"
            name="mfgDate"
            type="date"
            defaultValue={defaultValues?.mfgDate}
            className="input"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="location">
            Location
          </label>
          <input
            id="location"
            name="location"
            type="text"
            placeholder="Rack B, Row 3"
            defaultValue={defaultValues?.location}
            className="input"
          />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label className="label" htmlFor="expiryDate">
            Expiry date
          </label>
          <input
            id="expiryDate"
            name="expiryDate"
            type="date"
            defaultValue={defaultValues?.expiryDate}
            required
            className="input"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="quantity">
            Qty
          </label>
          <input
            id="quantity"
            name="quantity"
            type="number"
            step="any"
            defaultValue={defaultValues?.quantity}
            className="input"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="reorderThreshold">
            Reorder at
          </label>
          <input
            id="reorderThreshold"
            name="reorderThreshold"
            type="number"
            step="any"
            min="0"
            placeholder="e.g. 5"
            defaultValue={defaultValues?.reorderThreshold}
            className="input"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="unit">
            Unit
          </label>
          <input
            id="unit"
            name="unit"
            type="text"
            placeholder="strips"
            defaultValue={defaultValues?.unit}
            className="input"
          />
        </div>
        <div className="space-y-1.5">
          <label className="label" htmlFor="price">
            Unit price (₹)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="any"
            min="0"
            placeholder="0.00"
            defaultValue={defaultValues?.price}
            className="input"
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
    <button type="submit" disabled={pending} className="btn">
      {pending ? pendingLabel : label}
    </button>
  );
}
