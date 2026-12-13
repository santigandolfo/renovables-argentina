import type { ProjectStatus } from "@/lib/data/schemas";
import type { TechKey } from "@/lib/technologies";

export interface MapPlant {
  id: string;
  name: string;
  tech: TechKey;
  mw: number | null;
  provinceName: string | null;
  operator: string | null;
  lat: number;
  lon: number;
}

export interface MapProject {
  id: string;
  name: string;
  tech: TechKey;
  mw: number | null;
  provinceName: string | null;
  round: string | null;
  status: ProjectStatus;
  lat: number;
  lon: number;
}
