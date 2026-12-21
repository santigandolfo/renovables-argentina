import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { ProvinceMix } from "@/components/charts/province-stacked-chart";
import { ProvincesExplorer } from "@/components/maps/provinces-explorer";
import { PageHeader } from "@/components/ui/page-header";
import { latestOfficialCapacity, meta, plants, provinces } from "@/lib/data";
import { statsByProvince } from "@/lib/data/aggregate";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Provinces");
  return pageMetadata({ title: t("title"), description: t("description"), path: "/provincias" });
}

const stats = statsByProvince(plants, provinces);
export default async function ProvincesPage() {
  const t = await getTranslations("Provinces");
  const format = await getFormatter();
  const date = format.dateTime(new Date(`${latestOfficialCapacity.asOf}-01T12:00:00Z`), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      <ProvincesExplorer
        stats={stats}
        geojson={provinces}
        officialByTech={latestOfficialCapacity.byTech}
        officialDate={date}
      />
      <ProvinceMix stats={stats} />
      <p className="text-xs text-muted-foreground">
        {t("excluded", { missing: meta.plantsWithoutPower })}
      </p>
    </div>
  );
}
