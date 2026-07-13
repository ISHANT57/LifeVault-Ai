import { createOpenAICompatibleProvider } from "./openai-compatible";

// Llama 4 models are natively multimodal, so no separate "-vision" variant
// is needed. Verified live against a real test image before picking this
// one: fast (~500ms) and accurate. Overridable without a code change in
// case Groq deprecates it (as happened with an earlier Gemini model).
export const groqProvider = createOpenAICompatibleProvider({
  name: "groq",
  baseURL: "https://api.groq.com/openai/v1",
  apiKeyEnvVar: "GROQ_API_KEY",
  model: () => process.env.GROQ_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct",
});
