import { describe, expect, it } from "vitest";
import curated from "../src/data/curated/bess-projects.json";
import { bessSchema } from "../src/lib/data/schemas";

const bess = bessSchema.parse(curated);

describe("curated BESS data", () => {
  it("named project power adds up to the declared named total per program", () => {
    for (const program of bess.programs) {
      const sum = bess.projects
        .filter((p) => p.program === program.id)
        .reduce((acc, p) => acc + p.mw, 0);
      expect(sum).toBe(program.namedMw);
    }
  });

  it("never names more power than what was awarded", () => {
    for (const program of bess.programs) {
      expect(program.namedMw).toBeLessThanOrEqual(program.awardedMw);
    }
  });

  it("AlmaSADI regions add up to the awarded total", () => {
    const total = bess.sadiRegions.reduce((acc, r) => acc + r.mw, 0);
    const sadi = bess.programs.find((p) => p.id === "almasadi");
    expect(total).toBe(sadi?.awardedMw);
  });

  it("operating power equals the sum of operating projects", () => {
    const sum = bess.projects
      .filter((p) => p.status === "operating")
      .reduce((acc, p) => acc + p.mw, 0);
    expect(bess.operatingMw).toBe(sum);
  });

  it("references only declared sources and has complete coordinates or none", () => {
    const ids = new Set(bess.sources.map((s) => s.id));
    for (const p of bess.projects) {
      for (const id of p.sourceIds) expect(ids.has(id)).toBe(true);
      expect(p.lat === null).toBe(p.lon === null);
    }
  });
});
