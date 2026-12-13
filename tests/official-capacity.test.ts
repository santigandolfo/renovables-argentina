import { describe, expect, it } from "vitest";
import curated from "../src/data/curated/cammesa-annual-capacity.json";
import { renewableMw, totalMw } from "../src/lib/data/aggregate";
import { officialCapacitySchema } from "../src/lib/data/schemas";

const { entries, sources } = officialCapacitySchema.parse(curated);

describe("curated CAMMESA capacity", () => {
  it("has technology values that add up to the official total (rounding only)", () => {
    for (const e of entries) {
      expect(Math.abs(totalMw(e.byTech) - e.totalMw)).toBeLessThanOrEqual(5);
    }
  });

  it("matches the 2025 Ley 27.191 renewable total published by CAMMESA", () => {
    const e = entries.find((x) => x.asOf === "2025-12");
    expect(e && renewableMw(e.byTech)).toBe(7678);
  });

  it("is chronologically ordered with unique periods", () => {
    const periods = entries.map((e) => e.asOf);
    expect(periods).toEqual([...periods].sort());
    expect(new Set(periods).size).toBe(periods.length);
  });

  it("references only declared sources", () => {
    const ids = new Set(sources.map((s) => s.id));
    for (const e of entries) expect(ids.has(e.sourceId)).toBe(true);
  });
});
