import { renewableMw, sumTechs, totalMw } from "@/lib/data/aggregate";
import type {
  CapacityEntry,
  CuratedGenerationEntry,
  GenerationYear,
  OfficialGeneration,
  RenewableMix,
} from "@/lib/data/schemas";
import { RENEWABLE_TECHS, TECH_KEYS, type TechKey } from "@/lib/technologies";

const round1 = (n: number) => Math.round(n * 10) / 10;
const toTwh = (gwh: number) => Math.round(gwh / 100) / 10;

type Point = { x: string };

/** Inserts empty points for skipped years so the chart shows a gap instead of bridging it. */
export const withGap = <T extends Point>(rows: T[]): (Point | T)[] => {
  const out: (Point | T)[] = [];
  for (const row of rows) {
    const prev = out.length ? Number(out[out.length - 1].x.slice(0, 4)) : null;
    const year = Number(row.x.slice(0, 4));
    if (prev !== null) {
      for (let y = prev + 1; y < year; y++) out.push({ x: String(y) });
    }
    out.push(row);
  }
  return out;
};

/** Capacity (MW) of the given technologies at each year-end. */
export const capacitySeries = (entries: CapacityEntry[], techs: readonly TechKey[]) =>
  withGap(
    entries.map((e) => ({
      x: String(e.year),
      ...Object.fromEntries(techs.map((t) => [t, e.byTech[t]])),
    })),
  );

/** Share (%) of installed capacity held by the given technologies. */
export const capacityShareSeries = (entries: CapacityEntry[], techs: readonly TechKey[]) =>
  withGap(
    entries.map((e) => ({
      x: String(e.year),
      capacity: round1((sumTechs(e.byTech, techs) / e.totalMw) * 100),
    })),
  );

const shares = (renewable: number, nuclear: number, total: number) => ({
  renewable: round1((renewable / total) * 100),
  nuclear: round1((nuclear / total) * 100),
  clean: round1(((renewable + nuclear) / total) * 100),
});

/**
 * Renewable (all hydro included), nuclear and clean (renewable + nuclear) share of generated
 * energy: 2012-2019 from CAMMESA by technology, 2020+ from Ambiente group totals. The Ambiente
 * published total can differ from its parts (2024 is 3,000 GWh lower), so the parts are summed.
 */
export const generationShareSeries = (
  history: GenerationYear[],
  official: OfficialGeneration[],
) => [
  ...history.map((y) => ({
    x: y.year,
    ...shares(renewableMw(y.byTech) + y.byTech.hydro_large, y.byTech.nuclear, totalMw(y.byTech)),
  })),
  ...official.map((y) => ({
    x: y.year,
    ...shares(y.renewableGwh, y.nuclearGwh, y.thermalGwh + y.nuclearGwh + y.renewableGwh),
  })),
];

/** Annual generation (TWh) by technology; years without data stay empty. */
export const generationTwhSeries = (history: GenerationYear[], curated: CuratedGenerationEntry[]) =>
  withGap(
    [...history, ...curated].map((y) => ({
      x: String(y.year),
      ...Object.fromEntries(TECH_KEYS.map((t) => [t, toTwh(y.byTech[t])])),
    })),
  );

/** Share (%) of each renewable technology, by year. */
export const renewableMixSeries = (mix: RenewableMix) =>
  mix.years.map((year, i) => ({
    x: year,
    ...Object.fromEntries(RENEWABLE_TECHS.map((t) => [t, mix.shares[t]?.[i] ?? 0])),
  }));
