import { describe, expect, it } from "vitest";
import { isValidExtraction, normalizeExtraction } from "./validation";

describe("normalizeExtraction", () => {
  it("passes through well-formed fields", () => {
    const output = normalizeExtraction({
      product_name: "Paracetamol 500mg",
      batch_number: "B123",
      mfg_date: "2026-01-01",
      expiry_date: "2028-01-31",
      confidence: 0.9,
    });
    expect(output).toEqual({
      productName: "Paracetamol 500mg",
      batchNumber: "B123",
      mfgDate: "2026-01-01",
      expiryDate: "2028-01-31",
      confidence: 0.9,
    });
  });

  it("discards a hallucinated non-ISO date instead of passing it through", () => {
    const output = normalizeExtraction({
      product_name: "Amoxicillin",
      expiry_date: "31/01/2028",
      confidence: 0.8,
    });
    expect(output.expiryDate).toBeNull();
  });

  it("discards a partial month/year date that wasn't normalized", () => {
    const output = normalizeExtraction({ product_name: "X", expiry_date: "2028-01" });
    expect(output.expiryDate).toBeNull();
  });

  it("defaults missing product_name to an empty string, not null/undefined", () => {
    const output = normalizeExtraction({ confidence: 0.5 });
    expect(output.productName).toBe("");
  });

  it("trims whitespace from product_name and batch_number", () => {
    const output = normalizeExtraction({
      product_name: "  Crocin  ",
      batch_number: "  B99  ",
    });
    expect(output.productName).toBe("Crocin");
    expect(output.batchNumber).toBe("B99");
  });

  it("clamps an out-of-range confidence into [0, 1]", () => {
    expect(normalizeExtraction({ product_name: "X", confidence: 1.5 }).confidence).toBe(1);
    expect(normalizeExtraction({ product_name: "X", confidence: -0.2 }).confidence).toBe(0);
  });

  it("treats a non-numeric confidence as null rather than throwing", () => {
    const output = normalizeExtraction({ product_name: "X", confidence: "high" });
    expect(output.confidence).toBeNull();
  });

  it("treats a non-string batch_number as null", () => {
    const output = normalizeExtraction({ product_name: "X", batch_number: 12345 });
    expect(output.batchNumber).toBeNull();
  });
});

describe("isValidExtraction", () => {
  it("rejects an empty product name", () => {
    expect(isValidExtraction(normalizeExtraction({ product_name: "" }))).toBe(false);
  });

  it("rejects a missing product name", () => {
    expect(isValidExtraction(normalizeExtraction({}))).toBe(false);
  });

  it("accepts a non-empty product name even with every other field null", () => {
    expect(isValidExtraction(normalizeExtraction({ product_name: "Something" }))).toBe(true);
  });
});
