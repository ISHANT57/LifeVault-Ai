import {
  ApiError,
  GoogleGenAI,
  Type,
  PartMediaResolutionLevel,
  ThinkingLevel,
  createUserContent,
  createPartFromBase64,
} from "@google/genai";
import type { AIProvider, ExtractionInput, ProviderCallResult } from "./types";
import { ProviderError } from "./types";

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

const RETRYABLE_STATUS = new Set([429, 500, 503]);

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI {
  client ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

export const geminiProvider: AIProvider = {
  name: "gemini",

  isConfigured() {
    return Boolean(process.env.GEMINI_API_KEY);
  },

  async extract({ imageBase64, mimeType, prompt }: ExtractionInput): Promise<ProviderCallResult> {
    let response;
    try {
      response = await getClient().models.generateContent({
        model: "gemini-3.5-flash",
        contents: createUserContent([
          prompt,
          // HIGH resolution does zoomed reframing at the same token cost as
          // MEDIUM — meaningfully better at small print (batch numbers, dates).
          createPartFromBase64(
            imageBase64,
            mimeType,
            PartMediaResolutionLevel.MEDIA_RESOLUTION_HIGH,
          ),
        ]),
        config: {
          responseMimeType: "application/json",
          responseSchema: EXTRACTION_SCHEMA,
          temperature: 0.1,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });
    } catch (err) {
      const retryable = err instanceof ApiError && RETRYABLE_STATUS.has(err.status);
      throw new ProviderError(
        err instanceof Error ? err.message : "Gemini request failed",
        retryable,
        err,
      );
    }

    const text = response.text;
    if (!text) {
      throw new ProviderError("Empty response from Gemini", false);
    }

    let raw: Record<string, unknown>;
    try {
      raw = JSON.parse(text);
    } catch {
      throw new ProviderError("Gemini returned non-JSON content", false);
    }

    return {
      raw,
      usage: {
        inputTokens: response.usageMetadata?.promptTokenCount,
        outputTokens: response.usageMetadata?.candidatesTokenCount,
      },
    };
  },
};
