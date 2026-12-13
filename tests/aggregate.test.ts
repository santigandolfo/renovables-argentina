import { describe, expect, it } from "vitest";
import {
  pipelineByTech,
  renewableMw,
  statsByProvince,
  sumByTech,
  totalMw,
} from "../src/lib/data/aggregate";
import type { Plant, Project } from "../src/lib/data/schemas";

const plant = (over: Partial<Plant>): Plant => ({
  id: "p",
  name: "P",
  tech: "wind",
  mw: 10,
  province: "06",
  lat: 0,
  lon: 0,
  system: "mem",
  operator: null,
  ...over,
});

describe("aggregations", () => {
  const plants = [
    plant({ tech: "wind", mw: 100 }),
    plant({ tech: "solar", mw: 50 }),
    plant({ tech: "thermal", mw: 350 }),
    plant({ tech: "hydro_large", mw: 500 }),
    plant({ tech: "solar", mw: null }),
  ];

  it("sums power per technology, ignoring missing values", () => {
    const by = sumByTech(plants);
    expect(by.solar).toBe(50);
    expect(totalMw(by)).toBe(1000);
  });

  it("counts only Ley 27.191 technologies as renewable (large hydro excluded)", () => {
    expect(renewableMw(sumByTech(plants))).toBe(150);
  });

  it("computes per-province stats, with empty provinces at zero", () => {
    const provinces = {
      type: "FeatureCollection" as const,
      features: [
        {
          type: "Feature" as const,
          properties: { id: "06", name: "Buenos Aires" },
          geometry: null,
        },
        { type: "Feature" as const, properties: { id: "14", name: "Córdoba" }, geometry: null },
      ],
    };
    const [ba, cba] = statsByProvince(plants, provinces);
    expect(ba.renewableShare).toBeCloseTo(0.15);
    expect(cba.totalMw).toBe(0);
    expect(cba.renewableShare).toBe(0);
  });
});

describe("pipelineByTech", () => {
  const project = (over: Partial<Project>): Project => ({
    id: "1",
    name: "x",
    tech: "solar",
    mw: 10,
    province: null,
    lat: null,
    lon: null,
    round: null,
    status: "under_construction",
    ...over,
  });

  it("excludes completed and non-renewable projects and sorts by power", () => {
    const rows = pipelineByTech([
      project({ tech: "solar", mw: 10 }),
      project({ tech: "wind", mw: 50 }),
      project({ tech: "wind", mw: null, status: "unknown" }),
      project({ tech: "solar", status: "completed" }),
      project({ tech: "hydro_large", mw: 1650 }),
    ]);
    expect(rows).toEqual([
      { tech: "wind", count: 2, mw: 50 },
      { tech: "solar", count: 1, mw: 10 },
    ]);
  });
});
