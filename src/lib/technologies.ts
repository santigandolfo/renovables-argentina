export const TECH_KEYS = [
  "wind",
  "solar",
  "hydro_small",
  "biomass",
  "biogas",
  "hydro_large",
  "nuclear",
  "thermal",
] as const;

export type TechKey = (typeof TECH_KEYS)[number];

/** Renewable per Ley 27.191: wind, solar, biomass, biogas and hydro up to 50 MW. */
export const RENEWABLE_TECHS: readonly TechKey[] = [
  "wind",
  "solar",
  "hydro_small",
  "biomass",
  "biogas",
];

/** Technologies a user can count as "renewable" or "clean"; thermal is never included. */
export const SELECTABLE_TECHS = [
  "wind",
  "solar",
  "hydro_large",
  "hydro_small",
  "biomass",
  "biogas",
  "nuclear",
] as const satisfies readonly TechKey[];

/** Quick selections; "renewable" follows the EU/IEA/Ember criterion (all hydro, bioenergy). */
export const PRESETS = {
  renewable: ["wind", "solar", "hydro_large", "hydro_small", "biomass", "biogas"],
  clean: ["wind", "solar", "hydro_large", "hydro_small", "biomass", "biogas", "nuclear"],
  windSolar: ["wind", "solar"],
} as const satisfies Record<string, readonly TechKey[]>;
export type PresetKey = keyof typeof PRESETS;

export const DEFAULT_TECHS: readonly TechKey[] = PRESETS.renewable;

/** Keeps a selection in canonical order, without duplicates or non-selectable technologies. */
export const normalizeTechs = (techs: readonly string[]): TechKey[] =>
  SELECTABLE_TECHS.filter((t) => techs.includes(t));

export const matchesPreset = (techs: readonly TechKey[], preset: PresetKey): boolean => {
  const set = normalizeTechs(PRESETS[preset]);
  return set.length === techs.length && set.every((t, i) => techs[i] === t);
};

export const isRenewable = (tech: TechKey): boolean => RENEWABLE_TECHS.includes(tech);

/** Hex colors shared by charts, maps and legends; readable on light and dark backgrounds. */
export const TECH_COLOR: Record<TechKey, string> = {
  wind: "#0ea5e9",
  solar: "#f59e0b",
  hydro_small: "#4f6bed",
  biomass: "#16a34a",
  biogas: "#84cc16",
  hydro_large: "#94a3c4",
  nuclear: "#a855f7",
  thermal: "#78716c",
};

export const emptyByTech = (): Record<TechKey, number> => ({
  wind: 0,
  solar: 0,
  hydro_small: 0,
  biomass: 0,
  biogas: 0,
  hydro_large: 0,
  nuclear: 0,
  thermal: 0,
});
