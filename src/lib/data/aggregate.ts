import { emptyByTech, isRenewable, RENEWABLE_TECHS, type TechKey } from "@/lib/technologies";
import type { Plant, Project, ProvinceCollection } from "./schemas";

export type ByTech = Record<TechKey, number>;

export const sumByTech = (plants: Plant[]): ByTech => {
  const acc = emptyByTech();
  for (const p of plants) acc[p.tech] += p.mw ?? 0;
  return acc;
};

export const renewableMw = (byTech: ByTech): number =>
  RENEWABLE_TECHS.reduce((sum, t) => sum + byTech[t], 0);

export const sumTechs = (byTech: ByTech, techs: readonly TechKey[]): number =>
  techs.reduce((sum, t) => sum + byTech[t], 0);

export const totalMw = (byTech: ByTech): number =>
  Object.values(byTech).reduce((sum, v) => sum + v, 0);

export interface ProvinceStat {
  id: string;
  name: string;
  byTech: ByTech;
  totalMw: number;
  renewableMw: number;
  /** Renewable capacity over total capacity, 0-1. */
  renewableShare: number;
}

export const statsByProvince = (plants: Plant[], provinces: ProvinceCollection): ProvinceStat[] =>
  provinces.features.map(({ properties }) => {
    const byTech = sumByTech(plants.filter((p) => p.province === properties.id));
    const total = totalMw(byTech);
    const renewable = renewableMw(byTech);
    return {
      id: properties.id,
      name: properties.name,
      byTech,
      totalMw: total,
      renewableMw: renewable,
      renewableShare: total > 0 ? renewable / total : 0,
    };
  });

export interface PipelineRow {
  tech: TechKey;
  count: number;
  /** Capacity of projects that report it. */
  mw: number;
}

/** Renewable projects not yet in operation, grouped by technology. */
export const pipelineByTech = (projects: Project[]): PipelineRow[] => {
  const rows = new Map<TechKey, PipelineRow>();
  for (const p of projects) {
    if (p.status === "completed" || !isRenewable(p.tech)) continue;
    const row = rows.get(p.tech) ?? { tech: p.tech, count: 0, mw: 0 };
    row.count += 1;
    row.mw += p.mw ?? 0;
    rows.set(p.tech, row);
  }
  return [...rows.values()].sort((a, b) => b.mw - a.mw);
};
