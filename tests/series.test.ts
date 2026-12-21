import { describe, expect, it } from "vitest";
import type { CapacityEntry, OfficialGeneration } from "../src/lib/data/schemas";
import {
  capacitySeries,
  capacityShareSeries,
  generationShareSeries,
  withGap,
} from "../src/lib/series";
import {
  DEFAULT_TECHS,
  emptyByTech,
  matchesPreset,
  normalizeTechs,
  PRESETS,
  RENEWABLE_TECHS,
} from "../src/lib/technologies";

describe("withGap", () => {
  it("inserts empty points for skipped years", () => {
    const rows = withGap([{ x: "2022" }, { x: "2025" }]);
    expect(rows.map((r) => r.x)).toEqual(["2022", "2023", "2024", "2025"]);
  });

  it("leaves consecutive years untouched", () => {
    expect(withGap([{ x: "2020" }, { x: "2021" }])).toHaveLength(2);
  });
});

const entry = (year: number, wind: number, thermal: number): CapacityEntry => ({
  year,
  asOf: `${year}-12`,
  sourceId: "s",
  totalMw: wind + thermal,
  byTech: { ...emptyByTech(), wind, thermal },
});

describe("capacity series", () => {
  const entries = [entry(2022, 100, 900), entry(2024, 300, 700)];

  it("keeps only renewable technologies and leaves 2023 empty", () => {
    const rows = capacitySeries(entries, RENEWABLE_TECHS);
    expect(rows.map((r) => r.x)).toEqual(["2022", "2023", "2024"]);
    expect(rows[0]).toMatchObject({ wind: 100, solar: 0 });
    expect(rows[0]).not.toHaveProperty("thermal");
    expect(rows[1]).toEqual({ x: "2023" });
  });

  it("computes the renewable share in percent", () => {
    const rows = capacityShareSeries(entries, RENEWABLE_TECHS);
    expect(rows[0]).toMatchObject({ capacity: 10 });
    expect(rows[2]).toMatchObject({ capacity: 30 });
  });
});

describe("generationShareSeries", () => {
  it("sums the parts instead of trusting the published total", () => {
    const official: OfficialGeneration[] = [
      { year: 2024, totalGwh: 100, thermalGwh: 50, nuclearGwh: 10, renewableGwh: 40 },
    ];
    const [point] = generationShareSeries([], official);
    // 40 / (50 + 10 + 40) and not 40 / 100's published total
    expect(point).toMatchObject({ renewable: 40, nuclear: 10, clean: 50 });

    const skewed = [{ ...official[0], totalGwh: 80 }];
    expect(generationShareSeries([], skewed)[0]).toMatchObject({ renewable: 40 });
  });
});

describe("tech selection", () => {
  it("defaults to the international renewable criterion without nuclear or thermal", () => {
    expect(DEFAULT_TECHS).toContain("hydro_large");
    expect(DEFAULT_TECHS).not.toContain("nuclear");
    expect(DEFAULT_TECHS).not.toContain("thermal");
  });

  it("normalizes selections: canonical order, no duplicates, no thermal", () => {
    expect(normalizeTechs(["solar", "thermal", "wind", "solar", "x"])).toEqual(["wind", "solar"]);
    expect(matchesPreset(normalizeTechs([...PRESETS.clean].reverse()), "clean")).toBe(true);
    expect(matchesPreset(["wind"], "windSolar")).toBe(false);
  });

  it("changes the capacity share with the selected technologies", () => {
    const e: CapacityEntry = {
      year: 2025,
      asOf: "2025-12",
      sourceId: "s",
      totalMw: 100,
      byTech: { ...emptyByTech(), wind: 10, hydro_large: 20, nuclear: 5, thermal: 65 },
    };
    const share = (techs: Parameters<typeof capacityShareSeries>[1]) =>
      capacityShareSeries([e], techs)[0];
    expect(share(PRESETS.windSolar)).toMatchObject({ capacity: 10 });
    expect(share(PRESETS.renewable)).toMatchObject({ capacity: 30 });
    expect(share(PRESETS.clean)).toMatchObject({ capacity: 35 });
  });
});
