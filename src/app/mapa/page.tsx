import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PlantsExplorer } from "@/components/maps/plants-explorer";
import type { MapPlant, MapProject } from "@/components/maps/types";
import { plants, projects, provinces } from "@/lib/data";
import { isRenewable } from "@/lib/technologies";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Map");
  return { title: t("title"), description: t("description") };
}

const provinceName = new Map(provinces.features.map((f) => [f.properties.id, f.properties.name]));

const mapPlants: MapPlant[] = plants.flatMap((p) =>
  p.lat === null || p.lon === null
    ? []
    : [
        {
          id: p.id,
          name: p.name,
          tech: p.tech,
          mw: p.mw,
          provinceName: p.province ? (provinceName.get(p.province) ?? null) : null,
          operator: p.operator,
          lat: p.lat,
          lon: p.lon,
        },
      ],
);

const mapProjects: MapProject[] = projects.flatMap((p) =>
  p.lat === null || p.lon === null || p.status === "completed" || !isRenewable(p.tech)
    ? []
    : [
        {
          id: p.id,
          name: p.name,
          tech: p.tech,
          mw: p.mw,
          provinceName: p.province ? (provinceName.get(p.province) ?? null) : null,
          round: p.round,
          status: p.status,
          lat: p.lat,
          lon: p.lon,
        },
      ],
);

export default async function MapPage() {
  const t = await getTranslations("Map");
  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-muted-foreground">{t("description")}</p>
      </header>
      <PlantsExplorer plants={mapPlants} projects={mapProjects} provinces={provinces} />
    </div>
  );
}
