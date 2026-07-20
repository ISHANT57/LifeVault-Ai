import { describe, expect, it } from "vitest";
import {
  getDaysUntilExpiry,
  getExpiryBucket,
  summarizeInventory,
} from "./expiry";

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

describe("summarizeInventory (value at risk)", () => {
  it("multiplies price by quantity into the right bucket", () => {
    const { value, counts, total } = summarizeInventory(
      [{ expiry_date: "2026-07-20", price: 100, quantity: 5 }], // soon
      today,
    );
    expect(value.soon).toBe(500);
    expect(counts.soon).toBe(1);
    expect(total).toBe(1);
  });

  it("treats a missing quantity as a single unit", () => {
    const { value } = summarizeInventory(
      [{ expiry_date: "2026-07-14", price: 42, quantity: null }], // critical
      today,
    );
    expect(value.critical).toBe(42);
  });

  it("excludes items with no price from the value (but still counts them)", () => {
    const { value, counts } = summarizeInventory(
      [{ expiry_date: "2026-07-12", price: null, quantity: 3 }], // expired
      today,
    );
    expect(value.expired).toBe(0);
    expect(counts.expired).toBe(1);
  });

  it("sums multiple items into their buckets", () => {
    const { value } = summarizeInventory(
      [
        { expiry_date: "2026-07-14", price: 10, quantity: 2 }, // critical 20
        { expiry_date: "2026-07-18", price: 5, quantity: 4 }, // soon 20
        { expiry_date: "2026-07-10", price: 8, quantity: 1 }, // expired 8
      ],
      today,
    );
    expect(value.critical).toBe(20);
    expect(value.soon).toBe(20);
    expect(value.expired).toBe(8);
    // "at risk" = critical + soon
    expect(value.critical + value.soon).toBe(40);
  });
});
