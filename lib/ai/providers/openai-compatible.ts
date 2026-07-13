import type { AIProvider, ExtractionInput, ProviderCallResult } from "./types";
import { ProviderError } from "./types";

type OpenAICompatibleConfig = {
  name: string;
  baseURL: string;
  apiKeyEnvVar: string;
  /** Model can be a fixed string or resolved lazily via env var, so a
   * deploy can change models without a code change. */
  model: string | (() => string);
  /** Local providers (Ollama) don't require a real API key — no
   * Authorization header is sent, and isConfigured() falls back to
   * isConfiguredCheck instead of checking apiKeyEnvVar's presence. */
  requiresApiKey?: boolean;
  /** Only used when requiresApiKey is false — e.g. Ollama is "configured"
   * when its base URL is set, not by any API key. */
  isConfiguredCheck?: () => boolean;
};

/**
 * Groq, OpenRouter, OpenAI, and Ollama (in OpenAI-compatibility mode) all
 * expose the same /chat/completions shape with image_url content parts and
 * JSON-mode response formatting — one factory covers all four instead of
 * four near-identical files.
 */
export function createOpenAICompatibleProvider(config: OpenAICompatibleConfig): AIProvider {
  const requiresKey = config.requiresApiKey ?? true;

  return {
    name: config.name,

    isConfigured() {
      if (!requiresKey) return config.isConfiguredCheck?.() ?? true;
      return Boolean(process.env[config.apiKeyEnvVar]);
    },

    async extract({ imageBase64, mimeType, prompt }: ExtractionInput): Promise<ProviderCallResult> {
      const apiKey = requiresKey ? process.env[config.apiKeyEnvVar] : undefined;
      const model = typeof config.model === "function" ? config.model() : config.model;

      let response: Response;
      try {
        response = await fetch(`${config.baseURL}/chat/completions`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "user",
                content: [
                  { type: "text", text: prompt },
                  {
                    type: "image_url",
                    image_url: { url: `data:${mimeType};base64,${imageBase64}` },
                  },
                ],
              },
            ],
            response_format: { type: "json_object" },
            temperature: 0.1,
          }),
        });
      } catch (err) {
        throw new ProviderError(`${config.name} network error`, true, err);
      }

      if (!response.ok) {
        const retryable = response.status === 429 || response.status >= 500;
        const body = await response.text().catch(() => "");
        throw new ProviderError(
          `${config.name} returned ${response.status}: ${body.slice(0, 300)}`,
          retryable,
        );
      }

      const json = await response.json();
      const text = json.choices?.[0]?.message?.content;
      if (!text) {
        throw new ProviderError(`${config.name} returned no content`, false);
      }

      let raw: Record<string, unknown>;
      try {
        raw = JSON.parse(text);
      } catch {
        throw new ProviderError(`${config.name} returned non-JSON content`, false);
      }

      return {
        raw,
        usage: {
          inputTokens: json.usage?.prompt_tokens,
          outputTokens: json.usage?.completion_tokens,
        },
      };
    },
  };
}
