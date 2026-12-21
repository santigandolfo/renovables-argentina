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

/**
 * How "renewable" is counted. `ley`: Ley 27.191 (hydro up to 50 MW). `renovable`: all hydro,
 * the EU/IEA/Ember criterion. `limpia`: renewable plus nuclear. Each set contains the previous.
 */
export const DEFINITIONS = ["ley", "renovable", "limpia"] as const;
export type Definition = (typeof DEFINITIONS)[number];

export const DEFINITION_TECHS: Record<Definition, readonly TechKey[]> = {
  ley: RENEWABLE_TECHS,
  renovable: [...RENEWABLE_TECHS, "hydro_large"],
  limpia: [...RENEWABLE_TECHS, "hydro_large", "nuclear"],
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
