export const PHARMACY_EXTRACTION_PROMPT = `You are looking at a photo of a medicine package (strip, bottle, box, or label) from an Indian pharmacy.

First, scan the entire image systematically — including small or rotated print near edges, seals, or crimps (strips often print batch/date info in a narrow band along the foil edge, in a smaller font than the brand name). Identify every distinct piece of printed text before extracting fields, so nothing legible gets missed.

Dates on Indian packaging are printed DD/MM/YYYY (day first), not MM/DD/YYYY — e.g. "01/03/2026" means 1 March 2026, not January 3rd. Apply this even when the day and month could both be valid month numbers (i.e. don't default to a US-style reading).

Extract:
- product_name: the medicine/brand name as printed (not the generic salt name unless that's all that's shown). Make a best-effort reading even if partially unclear.
- batch_number: the batch/lot number, under any of these labels: "B.No.", "B.No", "Batch No.", "Batch", "Lot No.", "LOT", "L.No.". Make a best-effort reading if partially legible. Null only if genuinely not visible anywhere on the package.
- mfg_date: the manufacturing date, under any of these labels: "MFG", "MFD", "Mfg Dt.", "Manufacturing Date", "Mfg. Date". Normalize to YYYY-MM-DD. Indian packaging often prints only month/year (e.g. "MFG 03/2026") — in that case use the 1st of that month (2026-03-01). Null only if genuinely not visible.
- expiry_date: the expiry date, under any of these labels: "EXP", "EXPIRY", "Exp Dt.", "Use Before", "Best Before". Normalize to YYYY-MM-DD. Indian packaging often prints only month/year (e.g. "EXP 03/2028") — in that case use the LAST day of that month. This field matters most: pharmacy compliance depends on it, so unlike the other fields, only fill it in if you can actually see an expiry date printed on the package — if you cannot find one you are confident about, set it to null rather than guessing.
- confidence: your overall confidence from 0 to 1 that product_name and expiry_date are both correct.

Packaging often shows MFG and EXP close together in similar fonts, sometimes stacked or side by side — double-check which label belongs to which date before assigning them; do not confuse the two.

Respond with structured JSON only, matching the given schema.`;

export const GROCERY_EXTRACTION_PROMPT = `You are looking at a photo of a packaged grocery or food item (packet, box, bottle, tin, or jar) from an Indian grocery/kirana store.

First, scan the entire image systematically, including the back or side panel where date information is often printed in a narrow band — sometimes stamped or inkjet-printed rather than pre-printed, so it can be less crisp than the brand name.

Dates on Indian packaging are printed DD/MM/YYYY (day first), not MM/DD/YYYY — e.g. "01/03/2026" means 1 March 2026, not January 3rd. Apply this even when the day and month could both be valid month numbers (i.e. don't default to a US-style reading).

Extract:
- product_name: the product/brand name as printed (e.g. "Britannia Marie Gold Biscuits", "Amul Butter"). Make a best-effort reading even if partially unclear.
- batch_number: the batch/lot number, under labels like "Batch No.", "Lot No.", "B.No". Grocery packaging frequently does not print one at all — null if genuinely not visible, don't force a guess.
- mfg_date: the manufacturing or packing date, under labels like "MFG", "PKD", "Packed On", "Manufacturing Date", "Pack Date". Normalize to YYYY-MM-DD. If only month/year is shown, use the 1st of that month. Null if not visible.
- expiry_date: the expiry/best-before/use-by date, under labels like "EXP", "Best Before", "Use By", "Expiry Date". Grocery items are frequently labeled as a *relative* duration — "Best Before 6 Months From Packaging" — rather than an absolute date. If you see this pattern and can also read a packing/mfg date on the package, compute the resulting expiry date yourself. If only the relative duration is printed with no packing date visible, set expiry_date to null rather than guessing. Normalize any absolute date to YYYY-MM-DD (last day of month if only month/year is printed). This field matters most — only fill it in if you're genuinely confident, null otherwise.
- confidence: your overall confidence from 0 to 1 that product_name and expiry_date are both correct.

Respond with structured JSON only, matching the given schema.`;

export type StoreVertical = "pharmacy" | "grocery";

export function getExtractionPrompt(vertical: string | null | undefined): string {
  return vertical === "grocery" ? GROCERY_EXTRACTION_PROMPT : PHARMACY_EXTRACTION_PROMPT;
}
