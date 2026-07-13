import type { AIProvider, ExtractionInput, ProviderCallResult } from "./types";
import { ProviderError } from "./types";

// Not wired up or tested — no CLAUDE_API_KEY has been provided. Anthropic's
// Messages API has a different shape than the OpenAI-compatible providers
// (image content blocks, no response_format json mode), so this can't
// reuse the shared factory. Ready the moment a key is added.
export const claudeProvider: AIProvider = {
  name: "claude",

  isConfigured() {
    return Boolean(process.env.CLAUDE_API_KEY);
  },

  async extract({ imageBase64, mimeType, prompt }: ExtractionInput): Promise<ProviderCallResult> {
    const apiKey = process.env.CLAUDE_API_KEY;
    const model = process.env.CLAUDE_MODEL || "claude-haiku-4-5-20251001";

    let response: Response;
    try {
      response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey!,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model,
          max_tokens: 1024,
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "image",
                  source: { type: "base64", media_type: mimeType, data: imageBase64 },
                },
                { type: "text", text: `${prompt}\n\nRespond with JSON only, no other text.` },
              ],
            },
          ],
        }),
      });
    } catch (err) {
      throw new ProviderError("claude network error", true, err);
    }

    if (!response.ok) {
      const retryable = response.status === 429 || response.status >= 500;
      const body = await response.text().catch(() => "");
      throw new ProviderError(
        `claude returned ${response.status}: ${body.slice(0, 300)}`,
        retryable,
      );
    }

    const json = await response.json();
    const text = json.content?.[0]?.text;
    if (!text) {
      throw new ProviderError("claude returned no content", false);
    }

    let raw: Record<string, unknown>;
    try {
      // Claude doesn't have a strict JSON-mode toggle — strip any
      // surrounding prose/code fences defensively before parsing.
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      raw = JSON.parse(jsonMatch ? jsonMatch[0] : text);
    } catch {
      throw new ProviderError("claude returned non-JSON content", false);
    }

    return {
      raw,
      usage: {
        inputTokens: json.usage?.input_tokens,
        outputTokens: json.usage?.output_tokens,
      },
    };
  },
};
