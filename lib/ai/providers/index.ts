import type { AIProvider } from "./types";
import { geminiProvider } from "./gemini";

// Groq and OpenRouter are added here in Phase B once their providers exist.
export const allProviders: AIProvider[] = [geminiProvider];
