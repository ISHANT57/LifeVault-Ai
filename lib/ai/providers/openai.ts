import { createOpenAICompatibleProvider } from "./openai-compatible";

// Not wired up or tested — no OPENAI_API_KEY has been provided. Ready to
// go the moment one is: isConfigured() will start returning true and the
// orchestrator will pick it up with no other code changes.
export const openaiProvider = createOpenAICompatibleProvider({
  name: "openai",
  baseURL: "https://api.openai.com/v1",
  apiKeyEnvVar: "OPENAI_API_KEY",
  model: () => process.env.OPENAI_MODEL || "gpt-4o-mini",
});
