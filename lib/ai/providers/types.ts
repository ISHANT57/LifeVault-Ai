/** Provider-agnostic input — the orchestrator resolves image bytes to base64
 * and the vertical to a prompt string once, before calling any provider, so
 * providers stay dumb: "given this prompt and image, return JSON." */
export type ExtractionInput = {
  imageBase64: string;
  mimeType: string;
  prompt: string;
};

/** Raw parsed JSON from a provider, before normalization/validation. Every
 * provider is prompted with the same field names, so this shape is
 * consistent regardless of which provider produced it. */
export type RawExtraction = Record<string, unknown>;

export type ProviderCallResult = {
  raw: RawExtraction;
  /** Token usage if the provider reports it, for cost/logging purposes. */
  usage?: { inputTokens?: number; outputTokens?: number };
};

export class ProviderError extends Error {
  constructor(
    message: string,
    /** Whether the orchestrator should retry the same provider (rate
     * limit / transient server error) vs. move straight to the next one
     * (bad request, unusable output). */
    public readonly retryable: boolean,
    public readonly cause?: unknown,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}

export interface AIProvider {
  readonly name: string;
  /** Whether this provider has the config (API key, etc.) it needs to run.
   * The orchestrator silently skips unconfigured providers. */
  isConfigured(): boolean;
  extract(input: ExtractionInput): Promise<ProviderCallResult>;
}
