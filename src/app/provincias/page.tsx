import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProvinceStackedChart } from "@/components/charts/province-stacked-chart";
import { ProvincesExplorer } from "@/components/maps/provinces-explorer";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { meta, plants, provinces } from "@/lib/data";
import { statsByProvince } from "@/lib/data/aggregate";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Provinces");
  return pageMetadata({ title: t("title"), description: t("description"), path: "/provincias" });
}

const stats = statsByProvince(plants, provinces);
const top10 = [...stats].sort((a, b) => b.renewableMw - a.renewableMw).slice(0, 10);

export default async function ProvincesPage() {
  const t = await getTranslations("Provinces");
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      <ProvincesExplorer stats={stats} geojson={provinces} />
      <Section title={t("stackedTitle")}>
        <ProvinceStackedChart stats={top10} label={t("stackedTitle")} />
      </Section>
      <p className="text-xs text-muted-foreground">
        {t("excluded", { missing: meta.plantsWithoutPower })}
      </p>
    </div>
  );
}
