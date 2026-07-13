import { getExtractionPrompt } from "./prompts";
import { normalizeExtraction, isValidExtraction, type ExtractionOutput } from "./validation";
import { ProviderError, type AIProvider } from "./providers/types";

const MAX_RETRIES_PER_PROVIDER = 1;
const RETRY_DELAY_MS = 1000;

const DEV_PRIORITY = ["groq", "openrouter", "ollama", "gemini"];
const PROD_PRIORITY = ["gemini", "groq", "openrouter", "openai", "claude"];

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** `AI_PROVIDER_PRIORITY` (comma-separated provider names) overrides the
 * built-in dev/prod lists without a code change — e.g. to force a specific
 * provider first while debugging one of them. */
function resolvePriority(): string[] {
  const override = process.env.AI_PROVIDER_PRIORITY;
  if (override) {
    return override.split(",").map((s) => s.trim()).filter(Boolean);
  }
  return process.env.NODE_ENV === "development" ? DEV_PRIORITY : PROD_PRIORITY;
}

export type ExtractionResult = {
  output: ExtractionOutput;
  providerUsed: string;
  latencyMs: number;
  /** Human-readable record of any providers that failed before one
   * succeeded — null if the first-choice provider worked. */
  fallbackReason: string | null;
  raw: unknown;
};

/**
 * Tries configured providers in priority order. Within a provider, retries
 * transient failures (rate limit / server overload) a couple of times
 * before giving up on that provider and moving to the next one. The caller
 * never needs to know which provider actually served the request.
 */
export async function extractWithFallback(
  imageBytes: Uint8Array,
  mimeType: string,
  vertical: string | null | undefined,
  providers: AIProvider[],
): Promise<ExtractionResult> {
  const imageBase64 = Buffer.from(imageBytes).toString("base64");
  const prompt = getExtractionPrompt(vertical);

  const byName = new Map(providers.map((p) => [p.name, p]));
  const priorityNames = resolvePriority();
  const orderedProviders = priorityNames
    .map((name) => byName.get(name))
    .filter((p): p is AIProvider => p !== undefined && p.isConfigured());

  if (orderedProviders.length === 0) {
    throw new Error(
      "No AI providers are configured. Set at least one of GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY.",
    );
  }

  const failures: string[] = [];
  const overallStart = performance.now();

  for (const provider of orderedProviders) {
    for (let attempt = 0; attempt <= MAX_RETRIES_PER_PROVIDER; attempt++) {
      try {
        const { raw } = await provider.extract({ imageBase64, mimeType, prompt });
        const output = normalizeExtraction(raw);

        if (!isValidExtraction(output)) {
          throw new ProviderError(
            "returned an unusable extraction (no product name)",
            false,
          );
        }

        return {
          output,
          providerUsed: provider.name,
          latencyMs: Math.round(performance.now() - overallStart),
          fallbackReason: failures.length > 0 ? failures.join("; ") : null,
          raw,
        };
      } catch (err) {
        const providerError =
          err instanceof ProviderError ? err : new ProviderError(String(err), false, err);
        const isLastAttempt = attempt >= MAX_RETRIES_PER_PROVIDER;

        if (providerError.retryable && !isLastAttempt) {
          await sleep(RETRY_DELAY_MS);
          continue;
        }

        failures.push(`${provider.name}: ${providerError.message}`);
        break;
      }
    }
  }

  throw new Error(`All AI providers failed: ${failures.join(" | ")}`);
}
