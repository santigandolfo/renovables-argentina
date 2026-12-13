import "server-only";
import officialCapacityJson from "@/data/curated/cammesa-annual-capacity.json";
import capacityHistoryJson from "@/data/generated/capacity-history.json";
import generationHistoryJson from "@/data/generated/generation-history.json";
import metaJson from "@/data/generated/meta.json";
import officialGenerationJson from "@/data/generated/official-generation.json";
import plantsJson from "@/data/generated/plants.json";
import projectsJson from "@/data/generated/projects.json";
import provincesJson from "@/data/generated/provinces.json";
import renewableMixJson from "@/data/generated/renewable-mix.json";
import {
  capacityHistorySchema,
  generationYearSchema,
  metaSchema,
  officialCapacitySchema,
  officialGenerationSchema,
  plantSchema,
  projectSchema,
  provinceCollectionSchema,
  renewableMixSchema,
} from "./schemas";

/** Static JSON written by `bun run data:fetch`, validated once at module load. */
export const plants = plantSchema.array().parse(plantsJson);
export const projects = projectSchema.array().parse(projectsJson);
export const provinces = provinceCollectionSchema.parse(provincesJson);
export const capacityHistory = capacityHistorySchema.parse(capacityHistoryJson);
export const generationHistory = generationYearSchema.array().parse(generationHistoryJson);
export const officialGeneration = officialGenerationSchema.array().parse(officialGenerationJson);
export const renewableMix = renewableMixSchema.parse(renewableMixJson);
export const meta = metaSchema.parse(metaJson);

/** Year-end capacity from CAMMESA annual reports; the latest entry drives the headline figures. */
export const officialCapacity = officialCapacitySchema.parse(officialCapacityJson);
export const latestOfficialCapacity = officialCapacity.years[officialCapacity.years.length - 1];
