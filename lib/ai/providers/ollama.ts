import { createOpenAICompatibleProvider } from "./openai-compatible";

// Dev-only: Ollama runs on a local machine, not in a serverless Vercel
// production deployment (no persistent box to run it on) — so this is
// never included in PROD_PRIORITY, only DEV_PRIORITY. No API key needed
// (it's a local server); it's only "configured" when OLLAMA_BASE_URL is
// explicitly set, so it's silently skipped by default rather than the
// orchestrator wasting a retry cycle on a connection refused error against
// localhost:11434 with nothing running there. Not tested — no local
// Ollama install was confirmed available in this environment.
export const ollamaProvider = createOpenAICompatibleProvider({
  name: "ollama",
  baseURL: `${process.env.OLLAMA_BASE_URL || "http://localhost:11434"}/v1`,
  apiKeyEnvVar: "",
  requiresApiKey: false,
  isConfiguredCheck: () => Boolean(process.env.OLLAMA_BASE_URL),
  model: () => process.env.OLLAMA_MODEL || "llava",
});
