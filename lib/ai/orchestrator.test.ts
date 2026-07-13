import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { extractWithFallback } from "./orchestrator";
import { ProviderError, type AIProvider } from "./providers/types";

const FAKE_IMAGE = new Uint8Array([1, 2, 3]);

function fakeProvider(
  name: string,
  behavior: (callCount: number) => Promise<{ raw: Record<string, unknown> }>,
  configured = true,
): AIProvider & { calls: number } {
  const provider = {
    name,
    calls: 0,
    isConfigured: () => configured,
    async extract() {
      provider.calls++;
      return behavior(provider.calls);
    },
  };
  return provider;
}

const VALID_RAW = { product_name: "Test Product", confidence: 0.9 };

let originalEnv: NodeJS.ProcessEnv;

beforeEach(() => {
  originalEnv = { ...process.env };
});

afterEach(() => {
  process.env = originalEnv;
  vi.useRealTimers();
});

describe("extractWithFallback", () => {
  it("returns the first provider's result with no fallback reason when it succeeds", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async () => ({ raw: VALID_RAW }));
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }));

    const result = await extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]);

    expect(result.providerUsed).toBe("a");
    expect(result.fallbackReason).toBeNull();
    expect(a.calls).toBe(1);
    expect(b.calls).toBe(0);
  });

  it("falls through to the next provider on a non-retryable failure", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async () => {
      throw new ProviderError("bad request", false);
    });
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }));

    const result = await extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]);

    expect(result.providerUsed).toBe("b");
    expect(result.fallbackReason).toContain("a:");
    expect(result.fallbackReason).toContain("bad request");
    expect(a.calls).toBe(1); // non-retryable — no retry attempt
  });

  it("retries a retryable failure once before falling through", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async () => {
      throw new ProviderError("rate limited", true);
    });
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }));

    const result = await extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]);

    expect(result.providerUsed).toBe("b");
    expect(a.calls).toBe(2); // initial attempt + one retry
  }, 10000);

  it("succeeds on the retry without falling through", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async (callCount) => {
      if (callCount === 1) throw new ProviderError("transient", true);
      return { raw: VALID_RAW };
    });
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }));

    const result = await extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]);

    expect(result.providerUsed).toBe("a");
    expect(a.calls).toBe(2);
    expect(b.calls).toBe(0);
  }, 10000);

  it("skips unconfigured providers entirely", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async () => ({ raw: VALID_RAW }), false);
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }));

    const result = await extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]);

    expect(result.providerUsed).toBe("b");
    expect(a.calls).toBe(0);
  });

  it("treats an empty product name as a provider failure, not a success", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async () => ({ raw: { product_name: "", confidence: 0.9 } }));
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }));

    const result = await extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]);

    expect(result.providerUsed).toBe("b");
    expect(result.fallbackReason).toContain("unusable extraction");
  });

  it("throws an aggregated error when every provider fails", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async () => {
      throw new ProviderError("a broke", false);
    });
    const b = fakeProvider("b", async () => {
      throw new ProviderError("b broke", false);
    });

    await expect(
      extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]),
    ).rejects.toThrow(/a broke[\s\S]*b broke/);
  });

  it("throws immediately when no providers are configured", async () => {
    process.env.AI_PROVIDER_PRIORITY = "a,b";
    const a = fakeProvider("a", async () => ({ raw: VALID_RAW }), false);
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }), false);

    await expect(
      extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]),
    ).rejects.toThrow(/no ai providers are configured/i);
  });

  it("respects AI_PROVIDER_PRIORITY order even when it differs from registry order", async () => {
    process.env.AI_PROVIDER_PRIORITY = "b,a";
    const a = fakeProvider("a", async () => ({ raw: VALID_RAW }));
    const b = fakeProvider("b", async () => ({ raw: VALID_RAW }));

    // registry order is [a, b], but priority says b first
    const result = await extractWithFallback(FAKE_IMAGE, "image/jpeg", "pharmacy", [a, b]);

    expect(result.providerUsed).toBe("b");
    expect(a.calls).toBe(0);
  });
});
