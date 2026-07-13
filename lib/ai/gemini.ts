import {
  ApiError,
  GoogleGenAI,
  Type,
  PartMediaResolutionLevel,
  ThinkingLevel,
  createUserContent,
  createPartFromBase64,
} from "@google/genai";
import { getExtractionPrompt } from "./prompts";

const client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const RETRYABLE_STATUS = new Set([429, 500, 503]);
const RETRY_DELAYS_MS = [1000, 3000];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Retries transient failures (rate limit / server overload) with a short
 * backoff. Non-retryable errors (bad request, auth) fail immediately. */
async function withRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn();
    } catch (err) {
      const retryable = err instanceof ApiError && RETRYABLE_STATUS.has(err.status);
      if (!retryable || attempt >= RETRY_DELAYS_MS.length) {
        throw err;
      }
      await sleep(RETRY_DELAYS_MS[attempt]);
    }
  }
}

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
  vertical?: string | null,
): Promise<ExtractionResult> {
  const base64 = Buffer.from(imageBytes).toString("base64");

  const response = await withRetry(() =>
    client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: createUserContent([
        getExtractionPrompt(vertical),
        // HIGH resolution does zoomed reframing at the same token cost as
        // MEDIUM — meaningfully better at small print (batch numbers, dates)
        // without slowing things down.
        createPartFromBase64(
          base64,
          mimeType,
          PartMediaResolutionLevel.MEDIA_RESOLUTION_HIGH,
        ),
      ]),
      config: {
        responseMimeType: "application/json",
        responseSchema: EXTRACTION_SCHEMA,
        // Low temperature: this is a read-the-label extraction task, not a
        // creative one — determinism helps accuracy here.
        temperature: 0.1,
        // gemini-3.5+ uses thinkingLevel (the older thinkingBudget errors on
        // these models). LOW is enough for the light reasoning this needs
        // (telling MFG from EXP, normalizing month/year to a date) without
        // paying for the deep multi-step reasoning this task doesn't need —
        // that "thinking" time is most of the current latency.
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    }),
  );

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
