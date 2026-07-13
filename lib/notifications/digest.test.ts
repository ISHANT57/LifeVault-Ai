import { describe, expect, it } from "vitest";
import { getDueNotifications, type DigestItem } from "./digest";

const today = new Date(2026, 6, 13); // 2026-07-13, fixed for deterministic tests

const settings = {
  criticalDays: 1,
  normalDays: 3,
  advanceDays: 7,
  longTermDays: 30,
};

function item(id: string, expiryDate: string): DigestItem {
  return { id, productName: `Item ${id}`, expiryDate };
}

describe("getDueNotifications", () => {
  it("flags an item exactly at the critical threshold (tomorrow)", () => {
    const due = getDueNotifications([item("a", "2026-07-14")], settings, today, new Set());
    expect(due).toHaveLength(1);
    expect(due[0].itemId).toBe("a");
  });

  it("flags an already-expired item regardless of threshold match", () => {
    const due = getDueNotifications([item("a", "2026-06-01")], settings, today, new Set());
    expect(due).toHaveLength(1);
    expect(due[0].title).toContain("expired");
  });

  it("does not flag an item that matches no threshold (2 days out)", () => {
    const due = getDueNotifications([item("a", "2026-07-15")], settings, today, new Set());
    expect(due).toHaveLength(0);
  });

  it("flags an item exactly at the advance threshold (7 days)", () => {
    const due = getDueNotifications([item("a", "2026-07-20")], settings, today, new Set());
    expect(due).toHaveLength(1);
  });

  it("does not flag an item far beyond every threshold", () => {
    const due = getDueNotifications([item("a", "2027-01-01")], settings, today, new Set());
    expect(due).toHaveLength(0);
  });

  it("skips items already notified today", () => {
    const due = getDueNotifications(
      [item("a", "2026-07-14")],
      settings,
      today,
      new Set(["a"]),
    );
    expect(due).toHaveLength(0);
  });

  it("processes multiple items independently", () => {
    const due = getDueNotifications(
      [item("a", "2026-07-14"), item("b", "2026-07-15"), item("c", "2026-06-01")],
      settings,
      today,
      new Set(),
    );
    expect(due.map((d) => d.itemId).sort()).toEqual(["a", "c"]);
  });
});
