/** Ley 27.191 targets: renewable share of national electricity demand, % by end of year. */
export const LEY_27191_TARGETS = [
  { year: 2017, pct: 8 },
  { year: 2019, pct: 12 },
  { year: 2021, pct: 16 },
  { year: 2023, pct: 18 },
  { year: 2025, pct: 20 },
] as const;

/** Share of demand actually covered per CAMMESA's Informe Anual 2025 (Ley 27.191 renewables). */
export const LEY_27191_OBSERVED = { year: 2025, pct: 18.9 } as const;
