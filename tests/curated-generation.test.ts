import { describe, expect, it } from "vitest";
import curated from "../src/data/curated/cammesa-annual-generation.json";
import official from "../src/data/generated/official-generation.json";
import { totalMw } from "../src/lib/data/aggregate";
import { curatedGenerationSchema } from "../src/lib/data/schemas";

const { entries, sources } = curatedGenerationSchema.parse(curated);

describe("curated annual generation", () => {
  it("adds up to the Ambiente group totals (thermal + nuclear + renewable) within 0.2%", () => {
    for (const e of entries) {
      const ref = official.find((o) => o.year === e.year);
      expect(ref, `Ambiente has ${e.year}`).toBeDefined();
      if (!ref) continue;
      const parts = ref.thermalGwh + ref.nuclearGwh + ref.renewableGwh;
      expect(Math.abs(totalMw(e.byTech) - parts) / parts).toBeLessThan(0.002);
    }
  });

  it("matches nuclear and thermal published by CAMMESA for 2025", () => {
    const e = entries.find((x) => x.year === 2025);
    expect(e?.byTech.nuclear).toBe(10761);
    expect(e?.byTech.thermal).toBe(75225);
  });

  it("matches the 2023 groups published by CAMMESA", () => {
    const e = entries.find((x) => x.year === 2023);
    expect(e?.byTech).toMatchObject({ nuclear: 8963, thermal: 73020, hydro_large: 39332 });
  });

  it("flags only derived renewable technologies as estimated", () => {
    for (const e of entries) {
      for (const tech of e.estimatedTechs) {
        expect(["wind", "solar", "hydro_small", "biomass", "biogas"]).toContain(tech);
      }
    }
  });

  it("is ordered by year and references declared sources", () => {
    const years = entries.map((e) => e.year);
    expect(years).toEqual([...years].sort());
    const ids = new Set(sources.map((s) => s.id));
    for (const e of entries) expect(ids.has(e.sourceId)).toBe(true);
  });
});
