import { z } from "zod";
import { TECH_KEYS } from "@/lib/technologies";

export const techKeySchema = z.enum(TECH_KEYS);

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

export const projectStatusSchema = z.enum([
  "under_construction",
  "completed",
  "not_started",
  "unknown",
]);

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

export const capacityHistorySchema = z.array(
  z.object({ period: z.string(), byTech: byTechSchema }),
);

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

/** Hand-curated year-end capacity from CAMMESA annual reports (no open dataset after 2020). */
export const officialCapacitySchema = z.object({
  source: z.object({ name: z.string(), url: z.string() }),
  years: z
    .array(z.object({ year: z.number().int(), totalMw: z.number(), byTech: byTechSchema }))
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
export type CapacityPoint = z.infer<typeof capacityHistorySchema>[number];
export type GenerationYear = z.infer<typeof generationYearSchema>;
export type OfficialGeneration = z.infer<typeof officialGenerationSchema>;
export type RenewableMix = z.infer<typeof renewableMixSchema>;
export type ProvinceCollection = z.infer<typeof provinceCollectionSchema>;
export type OfficialCapacity = z.infer<typeof officialCapacitySchema>;
export type Meta = z.infer<typeof metaSchema>;
