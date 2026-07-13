export const PHARMACY_EXTRACTION_PROMPT = `You are looking at a photo of a medicine package (strip, bottle, box, or label) from an Indian pharmacy.

Extract:
- product_name: the medicine/brand name as printed (not the generic salt name unless that's all that's shown).
- batch_number: the batch/lot number if visible (often labeled "B.No.", "Batch", or "Lot"). Null if not visible.
- mfg_date: the manufacturing date, normalized to YYYY-MM-DD. Indian packaging often prints only month/year (e.g. "MFG 03/2026") — in that case use the 1st of that month (2026-03-01). Null if not visible.
- expiry_date: the expiry date, normalized to YYYY-MM-DD. Indian packaging often prints only month/year (e.g. "EXP 03/2028") — in that case use the LAST day of that month. This field matters most: pharmacy compliance depends on it. Only fill it in if you can actually see an expiry date printed on the package — if you cannot find one you are confident about, set it to null rather than guessing.
- confidence: your overall confidence from 0 to 1 that product_name and expiry_date are both correct.

Packaging often shows MFG and EXP close together in similar fonts — do not confuse them. EXP/EXPIRY is what matters most for this use case.

Respond with structured JSON only, matching the given schema.`;
