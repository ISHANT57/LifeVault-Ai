import type { RawExtraction } from "./providers/types";

export type ExtractionOutput = {
  productName: string;
  batchNumber: string | null;
  mfgDate: string | null;
  expiryDate: string | null;
  confidence: number | null;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Only trust dates in the exact YYYY-MM-DD shape every prompt asks for;
 * anything else (hallucinated format, partial date) is discarded rather
 * than passed through to a Postgres `date` column insert. */
function sanitizeDate(value: unknown): string | null {
  return typeof value === "string" && ISO_DATE.test(value) ? value : null;
}

function sanitizeConfidence(value: unknown): number | null {
  if (typeof value !== "number" || Number.isNaN(value)) return null;
  return Math.min(1, Math.max(0, value));
}

/** The single place every provider's raw JSON funnels through on its way
 * to becoming a trusted ExtractionOutput — keeps date/type sanitization
 * identical regardless of which provider produced the raw response. */
export function normalizeExtraction(raw: RawExtraction): ExtractionOutput {
  return {
    productName: typeof raw.product_name === "string" ? raw.product_name.trim() : "",
    batchNumber: typeof raw.batch_number === "string" ? raw.batch_number.trim() : null,
    mfgDate: sanitizeDate(raw.mfg_date),
    expiryDate: sanitizeDate(raw.expiry_date),
    confidence: sanitizeConfidence(raw.confidence),
  };
}

/** A provider can return well-formed JSON that's still useless (empty
 * product name) — that's treated as a provider failure so the orchestrator
 * falls through to the next provider rather than surfacing a blank draft. */
export function isValidExtraction(output: ExtractionOutput): boolean {
  return output.productName.length > 0;
}
