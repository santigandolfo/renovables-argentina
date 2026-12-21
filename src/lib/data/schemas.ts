import { z } from "zod";
import { TECH_KEYS } from "@/lib/technologies";

const techKeySchema = z.enum(TECH_KEYS);

const byTechSchema = z.record(techKeySchema, z.number());

export const plantSchema = z.object({
  id: z.string(),
  name: z.string(),
  tech: techKeySchema,
  mw: z.number().nullable(),
  /** INDEC province code (e.g. "06"), null when not attributable to one province. */
  province: z.string().nullable(),
  lat: z.number().nullable(),
  lon: z.number().nullable(),
  system: z.enum(["mem", "non_mem", "isolated"]),
  operator: z.string().nullable(),
});

const projectStatusSchema = z.enum(["under_construction", "completed", "not_started", "unknown"]);

export const projectSchema = z.object({
  id: z.string(),
  name: z.string(),
  tech: techKeySchema,
  mw: z.number().nullable(),
  province: z.string().nullable(),
  lat: z.number().nullable(),
  lon: z.number().nullable(),
  round: z.string().nullable(),
  status: projectStatusSchema,
});

export const generationYearSchema = z.object({
  year: z.number().int(),
  /** Net generation in GWh by technology; only available up to 2019. */
  byTech: byTechSchema,
});

export const officialGenerationSchema = z.object({
  year: z.number().int(),
  totalGwh: z.number(),
  thermalGwh: z.number(),
  nuclearGwh: z.number(),
  /** Includes hydro of any size. */
  renewableGwh: z.number(),
});

export const renewableMixSchema = z.object({
  years: z.array(z.number().int()),
  /** Percent of non-large-hydro renewable generation, by technology key. */
  shares: z.partialRecord(techKeySchema, z.array(z.number())),
});

export const provinceCollectionSchema = z.object({
  type: z.literal("FeatureCollection"),
  features: z.array(
    z.object({
      type: z.literal("Feature"),
      properties: z.object({ id: z.string(), name: z.string() }),
      geometry: z.any(),
    }),
  ),
});

/** Hand-curated capacity from CAMMESA reports (no open dataset after 2020). */
export const officialCapacitySchema = z.object({
  sources: z.array(z.object({ id: z.string(), name: z.string(), url: z.string() })).min(1),
  entries: z
    .array(
      z.object({
        year: z.number().int(),
        /** Month the figure refers to, YYYY-MM. */
        asOf: z.string().regex(/^\d{4}-\d{2}$/),
        sourceId: z.string(),
        totalMw: z.number(),
        byTech: byTechSchema,
      }),
    )
    .min(1),
});

/** Annual net generation (GWh) by technology, hand-curated from CAMMESA reports. */
export const curatedGenerationSchema = z.object({
  sources: z.array(z.object({ id: z.string(), name: z.string(), url: z.string() })).min(1),
  entries: z
    .array(
      z.object({
        year: z.number().int(),
        sourceId: z.string(),
        /** Technologies whose value is derived rather than read from a report. */
        estimatedTechs: z.array(techKeySchema),
        byTech: byTechSchema,
      }),
    )
    .min(1),
});

export const metaSchema = z.object({
  generatedAt: z.string(),
  sources: z.array(z.object({ id: z.string(), name: z.string(), url: z.string() })),
  plantsWithoutPower: z.number().int(),
});

export type Plant = z.infer<typeof plantSchema>;
export type Project = z.infer<typeof projectSchema>;
export type ProjectStatus = z.infer<typeof projectStatusSchema>;
export type GenerationYear = z.infer<typeof generationYearSchema>;
export type OfficialGeneration = z.infer<typeof officialGenerationSchema>;
export type RenewableMix = z.infer<typeof renewableMixSchema>;
export type ProvinceCollection = z.infer<typeof provinceCollectionSchema>;
export type CapacityEntry = z.infer<typeof officialCapacitySchema>["entries"][number];
export type CuratedGenerationEntry = z.infer<typeof curatedGenerationSchema>["entries"][number];

/** Hand-curated battery storage (BESS) awards; there is no open dataset for them yet. */
export const bessSchema = z.object({
  asOf: z.string(),
  operatingMw: z.number(),
  operatingNote: z.string(),
  sources: z.array(z.object({ id: z.string(), name: z.string(), url: z.string() })),
  programs: z.array(
    z.object({
      id: z.enum(["almagba", "almasadi"]),
      awardedMw: z.number(),
      namedMw: z.number(),
      note: z.string(),
    }),
  ),
  sadiRegions: z.array(
    z.object({
      region: z.enum([
        "buenos_aires",
        "nea_chaco_formosa",
        "noa",
        "pampeana",
        "nea_misiones_corrientes",
        "entre_rios",
        "santa_fe",
      ]),
      mw: z.number(),
    }),
  ),
  sadiCompanies: z.array(z.object({ company: z.string(), projects: z.number().int() })),
  projects: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      company: z.string(),
      program: z.enum(["almagba", "almasadi"]),
      mw: z.number(),
      mwh: z.number().nullable(),
      distributor: z.string().nullable(),
      locality: z.string().nullable(),
      /** Approximate, locality-level coordinates; null when no location is reported. */
      lat: z.number().nullable(),
      lon: z.number().nullable(),
      /** Commercial operation, actual or expected: "YYYY" or "YYYY-MM". */
      expected: z.string(),
      /** `imminent`: commissioning announced within weeks by an official source. */
      status: z.enum(["operating", "imminent", "planned"]),
      sourceIds: z.array(z.string()),
    }),
  ),
});

type Bess = z.infer<typeof bessSchema>;
export type BessProject = Bess["projects"][number];
