import { describe, expect, it } from "vitest";
import curated from "../src/data/curated/cammesa-annual-capacity.json";
import { renewableMw, totalMw } from "../src/lib/data/aggregate";
import { officialCapacitySchema } from "../src/lib/data/schemas";

const { years } = officialCapacitySchema.parse(curated);

describe("curated CAMMESA capacity", () => {
  it("has technology values that add up to the official total (rounding only)", () => {
    for (const y of years) {
      expect(Math.abs(totalMw(y.byTech) - y.totalMw)).toBeLessThanOrEqual(5);
    }
  });

  it("matches the renewable (Ley 27.191) total published for 2025", () => {
    const y2025 = years.find((y) => y.year === 2025);
    expect(y2025 && renewableMw(y2025.byTech)).toBe(7678);
  });

  it("is ordered by year", () => {
    expect(years.map((y) => y.year)).toEqual([...years.map((y) => y.year)].sort());
  });
});
