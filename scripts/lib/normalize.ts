import type {
  CapacityPoint,
  GenerationYear,
  OfficialGeneration,
  Plant,
  Project,
  RenewableMix,
} from "../../src/lib/data/schemas";
import { emptyByTech, type TechKey } from "../../src/lib/technologies";

export type Row = Record<string, string>;

export const stripAccents = (s: string): string => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

export const normalizeName = (s: string): string =>
  stripAccents(s).toUpperCase().replace(/\s+/g, " ").trim();

export const toNumber = (v: string | undefined): number | null => {
  if (v === undefined || v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const emptyToNull = (v: string | undefined): string | null =>
  v === undefined || v.trim() === "" ? null : v.trim();

export type ProvinceResolver = (name: string | undefined) => string | null;

/** Maps a province name from a dataset to its INDEC code. */
export const buildProvinceResolver = (
  provinces: { id: string; name: string }[],
): ProvinceResolver => {
  const byName = new Map<string, string>();
  for (const p of provinces) byName.set(normalizeName(p.name), p.id);
  const ciudad = provinces.find((p) => p.name.startsWith("Ciudad Autónoma"));
  const tdf = provinces.find((p) => p.name.startsWith("Tierra del Fuego"));
  if (ciudad) byName.set("CIUDAD AUTONOMA DE BUENOS", ciudad.id);
  if (tdf) byName.set("TIERRA DEL FUEGO", tdf.id);
  return (name) => (name ? (byName.get(normalizeName(name)) ?? null) : null);
};

const PLANT_TECH: Record<string, TechKey> = {
  Biogas: "biogas",
  Biomasa: "biomass",
  Eólica: "wind",
  Fotovoltaica: "solar",
  Hidroeléctrica: "hydro_large",
  "Hidroeléctrica (Menor a 50 Mw)": "hydro_small",
  Nuclear: "nuclear",
  Térmica: "thermal",
};

const SYSTEM: Record<string, Plant["system"]> = {
  "Interconectado MEM": "mem",
  "Interconectada no MEM": "non_mem",
  Aislado: "isolated",
};

const parsePoint = (geojson: string | undefined) => {
  if (!geojson) return { lat: null, lon: null };
  try {
    const g = JSON.parse(geojson) as { coordinates?: [number, number] };
    const [lon, lat] = g.coordinates ?? [];
    return typeof lon === "number" && typeof lat === "number"
      ? { lat, lon }
      : { lat: null, lon: null };
  } catch {
    return { lat: null, lon: null };
  }
};

export const normalizePlants = (rows: Row[], resolveProvince: ProvinceResolver): Plant[] =>
  rows.flatMap((row, i) => {
    const tech = PLANT_TECH[row.tecnologia_etiqueta ?? ""];
    const system = SYSTEM[row.sistema ?? ""];
    if (!tech || !system) return [];
    return [
      {
        id: `${i}-${normalizeName(row.nombre ?? "")}`.replace(/ /g, "-"),
        name: (row.nombre ?? "").trim(),
        tech,
        mw: toNumber(row.potencia_instalada_mw),
        province: resolveProvince(row.provincia),
        ...parsePoint(row.geojson),
        system,
        operator: emptyToNull(row.nombre_agente),
      },
    ];
  });

const PROJECT_TECH: Record<string, TechKey> = {
  SOLAR: "solar",
  "SOLAR CON ALMACENAMIENTO": "solar",
  EÓLICA: "wind",
  "EÓLICO CON ALMACENAMIENTO": "wind",
  BIOGÁS: "biogas",
  BRS: "biogas",
  BIOMASA: "biomass",
  PAH: "hydro_small",
  HI: "hydro_large",
};

const PROJECT_STATUS: Record<string, Project["status"]> = {
  "En Construcción": "under_construction",
  Finalizado: "completed",
  "No iniciado": "not_started",
};

export const normalizeProjects = (rows: Row[], resolveProvince: ProvinceResolver): Project[] =>
  rows.flatMap((row) => {
    const tech = PROJECT_TECH[row.tecnologia ?? ""];
    if (!tech) return [];
    return [
      {
        id: (row.id ?? "").trim(),
        name: (row.proyecto ?? "").trim(),
        tech,
        mw: toNumber(row.potencia_mw),
        province: resolveProvince(row.provincia),
        lat: toNumber(row.latitud),
        lon: toNumber(row.longitud),
        round: emptyToNull(row.ronda),
        status: PROJECT_STATUS[row.estado ?? ""] ?? "unknown",
      },
    ];
  });

const round2 = (r: Record<TechKey, number>): Record<TechKey, number> => {
  const out = { ...r };
  for (const k of Object.keys(out) as TechKey[]) {
    out[k] = Math.round(out[k] * 100) / 100;
  }
  return out;
};

/** CAMMESA technology labels (installed power dataset) to our keys. */
const HISTORY_POWER_TECH: Record<string, TechKey> = {
  Eólica: "wind",
  Solar: "solar",
  Biogas: "biogas",
  Biomasa: "biomass",
  "Hidráulica Renovable": "hydro_small",
  "Micro Hidráulica": "hydro_small",
  Hidráulica: "hydro_large",
  Nuclear: "nuclear",
  "Motor Diesel": "thermal",
  "Turbina a gas": "thermal",
  "Ciclos Combinados": "thermal",
  Turbovapor: "thermal",
};

/** Some months were loaded twice (two `lote_id_log`); only the latest load of each is kept. */
export const buildCapacityHistory = (rows: Row[]): CapacityPoint[] => {
  const latestLote = new Map<string, number>();
  for (const row of rows) {
    const period = row.indice_tiempo;
    const lote = toNumber(row.lote_id_log) ?? 0;
    if (period) latestLote.set(period, Math.max(latestLote.get(period) ?? 0, lote));
  }

  const byPeriod = new Map<string, Record<TechKey, number>>();
  for (const row of rows) {
    const tech = HISTORY_POWER_TECH[row.tecnologia ?? ""];
    const mw = toNumber(row.potencia_instalada_mw);
    const period = row.indice_tiempo;
    if (!tech || mw === null || !period) continue;
    if ((toNumber(row.lote_id_log) ?? 0) !== latestLote.get(period)) continue;
    const acc = byPeriod.get(period) ?? emptyByTech();
    acc[tech] += mw;
    byPeriod.set(period, acc);
  }
  return [...byPeriod.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, byTech]) => ({ period, byTech: round2(byTech) }));
};

/** CAMMESA technology codes (generation dataset) to our keys. */
const HISTORY_GEN_TECH: Record<string, TechKey> = {
  EOL: "wind",
  SOL: "solar",
  BIOG: "biogas",
  BIOM: "biomass",
  HR: "hydro_small",
  MHID: "hydro_small",
  HID: "hydro_large",
  NUC: "nuclear",
  DI: "thermal",
  CC: "thermal",
  TG: "thermal",
  TV: "thermal",
};

/** Yearly net generation (GWh) by technology, keeping only complete years. */
export const buildGenerationHistory = (rows: Row[]): GenerationYear[] => {
  const byYear = new Map<number, Record<TechKey, number>>();
  const months = new Map<number, Set<string>>();
  for (const row of rows) {
    const tech = HISTORY_GEN_TECH[row.tecnologia ?? ""];
    const mwh = toNumber(row.generacion_neta_MWh);
    const year = toNumber(row.anio);
    if (!tech || mwh === null || year === null) continue;
    const acc = byYear.get(year) ?? emptyByTech();
    acc[tech] += mwh / 1000;
    byYear.set(year, acc);
    months.set(year, (months.get(year) ?? new Set()).add(row.mes ?? ""));
  }
  return [...byYear.entries()]
    .filter(([year]) => (months.get(year)?.size ?? 0) === 12)
    .sort(([a], [b]) => a - b)
    .map(([year, byTech]) => ({ year, byTech: round2(byTech) }));
};

/** Annual generation by source from the Ambiente portal (values in MWh). */
export const parseOfficialGeneration = (rows: Row[]): OfficialGeneration[] =>
  rows.map((row) => ({
    year: Number(row.año),
    totalGwh: Number(row.total) / 1000,
    thermalGwh: Number(row.energía_térmica) / 1000,
    nuclearGwh: Number(row.energía_nuclear) / 1000,
    renewableGwh: Number(row.energía_renovable) / 1000,
  }));

const MIX_TECH: Record<string, TechKey> = {
  "Hidro renovable": "hydro_small",
  Solar: "solar",
  Biogás: "biogas",
  Biomasa: "biomass",
  Eólica: "wind",
};

export const parseRenewableMix = (rows: Row[]): RenewableMix => {
  const yearCols = Object.keys(rows[0] ?? {}).filter((c) => c.startsWith("año_"));
  const shares: RenewableMix["shares"] = {};
  for (const row of rows) {
    const tech = MIX_TECH[row.tecnología ?? ""];
    if (tech) shares[tech] = yearCols.map((c) => Number(row[c]));
  }
  return { years: yearCols.map((c) => Number(c.slice(4))), shares };
};
