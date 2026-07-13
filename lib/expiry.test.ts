import { describe, expect, it } from "vitest";
import { getDaysUntilExpiry, getExpiryBucket } from "./expiry";

const today = new Date(2026, 6, 13); // 2026-07-13, matches a fixed "today" for deterministic tests

describe("getDaysUntilExpiry", () => {
  it("returns 0 for an item expiring today", () => {
    expect(getDaysUntilExpiry("2026-07-13", today)).toBe(0);
  });

  it("returns a positive count for a future date", () => {
    expect(getDaysUntilExpiry("2026-07-20", today)).toBe(7);
  });

  it("returns a negative count for a past date", () => {
    expect(getDaysUntilExpiry("2026-07-01", today)).toBe(-12);
  });
});

describe("getExpiryBucket", () => {
  it("buckets a past date as expired", () => {
    expect(getExpiryBucket("2026-07-12", today)).toBe("expired");
  });

  it("buckets today as critical", () => {
    expect(getExpiryBucket("2026-07-13", today)).toBe("critical");
  });

  it("buckets tomorrow as critical (the today/tomorrow boundary)", () => {
    expect(getExpiryBucket("2026-07-14", today)).toBe("critical");
  });

  it("buckets the day after tomorrow as soon (boundary just past critical)", () => {
    expect(getExpiryBucket("2026-07-15", today)).toBe("soon");
  });

  it("buckets exactly 7 days out as soon (boundary)", () => {
    expect(getExpiryBucket("2026-07-20", today)).toBe("soon");
  });

  it("buckets 8 days out as ok (boundary just past soon)", () => {
    expect(getExpiryBucket("2026-07-21", today)).toBe("ok");
  });

  it("buckets a far future date as ok", () => {
    expect(getExpiryBucket("2027-01-01", today)).toBe("ok");
  });
});
