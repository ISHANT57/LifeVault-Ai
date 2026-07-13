import type { AIProvider } from "./types";
import { geminiProvider } from "./gemini";
import { groqProvider } from "./groq";
import { openrouterProvider } from "./openrouter";
import { openaiProvider } from "./openai";
import { claudeProvider } from "./claude";
import { ollamaProvider } from "./ollama";

/**
 * The full registry. Providers with no configured API key simply report
 * isConfigured() === false and the orchestrator skips them — safe to list
 * everything here regardless of which ones are actually live in a given
 * environment.
 *
 * Live and tested: gemini, groq, openrouter.
 * Built but unverified (no key/local install available yet): openai,
 * claude, ollama — see individual provider files.
 */
export const allProviders: AIProvider[] = [
  geminiProvider,
  groqProvider,
  openrouterProvider,
  openaiProvider,
  claudeProvider,
  ollamaProvider,
];
