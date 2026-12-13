import type { Plant, Project } from "@/lib/data/schemas";

/** Coordinates are required on the map, and provinces are shown by name. */
type Located = { lat: number; lon: number; provinceName: string | null };

export type MapPlant = Pick<Plant, "id" | "name" | "tech" | "mw" | "operator"> & Located;

export type MapProject = Pick<Project, "id" | "name" | "tech" | "mw" | "round" | "status"> &
  Located;
