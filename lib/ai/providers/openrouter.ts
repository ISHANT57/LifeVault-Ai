import { createOpenAICompatibleProvider } from "./openai-compatible";

// Free-tier vision model. OpenRouter's shared free pool can rate-limit
// individual models (observed live), so this is a lower-priority fallback
// than Groq, not a primary path — overridable via env var if it gets
// deprecated or a better free option shows up.
export const openrouterProvider = createOpenAICompatibleProvider({
  name: "openrouter",
  baseURL: "https://openrouter.ai/api/v1",
  apiKeyEnvVar: "OPENROUTER_API_KEY",
  model: () => process.env.OPENROUTER_MODEL || "nvidia/nemotron-nano-12b-v2-vl:free",
});
