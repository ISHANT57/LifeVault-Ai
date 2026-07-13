export const PHARMACY_EXTRACTION_PROMPT = `You are looking at a photo of a medicine package (strip, bottle, box, or label) from an Indian pharmacy.

First, scan the entire image systematically — including small or rotated print near edges, seals, or crimps (strips often print batch/date info in a narrow band along the foil edge, in a smaller font than the brand name). Identify every distinct piece of printed text before extracting fields, so nothing legible gets missed.

Extract:
- product_name: the medicine/brand name as printed (not the generic salt name unless that's all that's shown). Make a best-effort reading even if partially unclear.
- batch_number: the batch/lot number, under any of these labels: "B.No.", "B.No", "Batch No.", "Batch", "Lot No.", "LOT", "L.No.". Make a best-effort reading if partially legible. Null only if genuinely not visible anywhere on the package.
- mfg_date: the manufacturing date, under any of these labels: "MFG", "MFD", "Mfg Dt.", "Manufacturing Date", "Mfg. Date". Normalize to YYYY-MM-DD. Indian packaging often prints only month/year (e.g. "MFG 03/2026") — in that case use the 1st of that month (2026-03-01). Null only if genuinely not visible.
- expiry_date: the expiry date, under any of these labels: "EXP", "EXPIRY", "Exp Dt.", "Use Before", "Best Before". Normalize to YYYY-MM-DD. Indian packaging often prints only month/year (e.g. "EXP 03/2028") — in that case use the LAST day of that month. This field matters most: pharmacy compliance depends on it, so unlike the other fields, only fill it in if you can actually see an expiry date printed on the package — if you cannot find one you are confident about, set it to null rather than guessing.
- confidence: your overall confidence from 0 to 1 that product_name and expiry_date are both correct.

Packaging often shows MFG and EXP close together in similar fonts, sometimes stacked or side by side — double-check which label belongs to which date before assigning them; do not confuse the two.

Respond with structured JSON only, matching the given schema.`;
