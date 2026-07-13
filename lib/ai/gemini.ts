import {
  GoogleGenAI,
  Type,
  createUserContent,
  createPartFromBase64,
} from "@google/genai";
import { PHARMACY_EXTRACTION_PROMPT } from "./prompts";

const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const EXTRACTION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    product_name: { type: Type.STRING },
    batch_number: { type: Type.STRING, nullable: true },
    mfg_date: { type: Type.STRING, nullable: true },
    expiry_date: { type: Type.STRING, nullable: true },
    confidence: { type: Type.NUMBER },
  },
  required: ["product_name", "confidence"],
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Only trust dates in the exact YYYY-MM-DD shape we asked for; anything
 * else (hallucinated format, partial date) is discarded rather than passed
 * through to a Postgres `date` column insert. */
function sanitizeDate(value: unknown): string | null {
  return typeof value === "string" && ISO_DATE.test(value) ? value : null;
}

export type ExtractionResult = {
  productName: string;
  batchNumber: string | null;
  mfgDate: string | null;
  expiryDate: string | null;
  confidence: number | null;
  raw: unknown;
};

export async function extractItemFromImage(
  imageBytes: Uint8Array,
  mimeType: string,
): Promise<ExtractionResult> {
  const base64 = Buffer.from(imageBytes).toString("base64");

  const response = await client.models.generateContent({
    model: "gemini-3.5-flash",
    contents: createUserContent([
      PHARMACY_EXTRACTION_PROMPT,
      createPartFromBase64(base64, mimeType),
    ]),
    config: {
      responseMimeType: "application/json",
      responseSchema: EXTRACTION_SCHEMA,
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error("Empty response from Gemini");
  }

  const parsed = JSON.parse(text);

  return {
    productName:
      typeof parsed.product_name === "string" ? parsed.product_name : "",
    batchNumber:
      typeof parsed.batch_number === "string" ? parsed.batch_number : null,
    mfgDate: sanitizeDate(parsed.mfg_date),
    expiryDate: sanitizeDate(parsed.expiry_date),
    confidence:
      typeof parsed.confidence === "number" ? parsed.confidence : null,
    raw: parsed,
  };
}
