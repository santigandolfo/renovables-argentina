import { describe, expect, it } from "vitest";
import type { CapacityEntry, OfficialGeneration } from "../src/lib/data/schemas";
import {
  capacityShareSeries,
  generationShareSeries,
  renewableCapacitySeries,
  withGap,
} from "../src/lib/series";
import { emptyByTech } from "../src/lib/technologies";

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
    const rows = renewableCapacitySeries(entries);
    expect(rows.map((r) => r.x)).toEqual(["2022", "2023", "2024"]);
    expect(rows[0]).toMatchObject({ wind: 100, solar: 0 });
    expect(rows[0]).not.toHaveProperty("thermal");
    expect(rows[1]).toEqual({ x: "2023" });
  });

  it("computes the renewable share in percent", () => {
    const rows = capacityShareSeries(entries);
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
