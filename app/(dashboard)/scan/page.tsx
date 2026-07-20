"use client";

import { useRef, useState } from "react";
import { useFormState } from "react-dom";
import { confirmScan } from "@/lib/actions/scans";
import { compressImage } from "@/lib/image";
import { ItemFormFields, ItemFormSubmitButton } from "../inventory/item-form-fields";

type Draft = {
  scanId: string;
  productName: string;
  batchNumber: string | null;
  mfgDate: string | null;
  expiryDate: string | null;
  confidence: number | null;
};

export default function ScanPage() {
  const [status, setStatus] = useState<"idle" | "uploading" | "reviewing">(
    "idle",
  );
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus("uploading");
    setError(null);

    const compressed = await compressImage(file);
    const formData = new FormData();
    formData.append("image", compressed);

    try {
      const res = await fetch("/api/scan", { method: "POST", body: formData });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Scan failed");
        setStatus("idle");
        return;
      }

      setDraft(data);
      setStatus("reviewing");
    } catch {
      setError("Network error. Check your connection and try again.");
      setStatus("idle");
    } finally {
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  if (status === "reviewing" && draft) {
    return (
      <ReviewForm
        draft={draft}
        onRetake={() => {
          setDraft(null);
          setStatus("idle");
        }}
      />
    );
  }

  return (
    <div className="max-w-md space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Scan a product</h1>
        <p className="mt-1 text-sm text-muted">
          Photograph the expiry date on the strip, bottle, or box. You&apos;ll
          review and confirm before anything is saved.
        </p>
      </div>

      {error && (
        <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      <label className="card card-hover block cursor-pointer border-dashed p-8 text-center">
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
          disabled={status === "uploading"}
        />
        {status === "uploading" ? (
          <span className="text-muted">Analyzing photo...</span>
        ) : (
          <span className="text-foreground">
            Tap to take a photo or upload one
          </span>
        )}
      </label>
    </div>
  );
}

function ReviewForm({
  draft,
  onRetake,
}: {
  draft: Draft;
  onRetake: () => void;
}) {
  const action = confirmScan.bind(null, draft.scanId);
  const [state, formAction] = useFormState(action, null);
  const lowConfidence = draft.confidence != null && draft.confidence < 0.6;
  const missingExpiry = !draft.expiryDate;

  return (
    <div className="max-w-md space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Review before saving</h1>
        <p className="mt-1 text-sm text-muted">
          Nothing is saved until you confirm. Fix anything the AI got wrong.
        </p>
      </div>

      {(lowConfidence || missingExpiry) && (
        <p className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-3 py-2 text-sm text-yellow-400">
          {missingExpiry
            ? "Couldn't confidently read an expiry date — please enter it manually."
            : "Low confidence extraction — double check every field."}
        </p>
      )}

      <form action={formAction} className="card space-y-3 p-5">
        {state?.error && (
          <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
            {state.error}
          </p>
        )}
        <ItemFormFields
          defaultValues={{
            productName: draft.productName,
            batchNumber: draft.batchNumber ?? undefined,
            mfgDate: draft.mfgDate ?? undefined,
            expiryDate: draft.expiryDate ?? undefined,
          }}
        />
        <div className="flex gap-3">
          <ItemFormSubmitButton
            label="Confirm and save"
            pendingLabel="Saving..."
          />
          <button type="button" onClick={onRetake} className="btn-ghost">
            Retake photo
          </button>
        </div>
      </form>
    </div>
  );
}
