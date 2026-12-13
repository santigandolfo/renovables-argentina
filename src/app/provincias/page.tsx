import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ProvinceStackedChart } from "@/components/charts/province-stacked-chart";
import { ProvincesExplorer } from "@/components/maps/provinces-explorer";
import { Section } from "@/components/ui/section";
import { meta, plants, provinces } from "@/lib/data";
import { statsByProvince } from "@/lib/data/aggregate";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Provinces");
  return { title: t("title"), description: t("description") };
}

const stats = statsByProvince(plants, provinces);
const top10 = [...stats].sort((a, b) => b.renewableMw - a.renewableMw).slice(0, 10);
const withoutProvince = plants.filter((p) => p.province === null).length;

export default async function ProvincesPage() {
  const t = await getTranslations("Provinces");
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-muted">{t("description")}</p>
      </header>
      <ProvincesExplorer stats={stats} geojson={provinces} />
      <Section title={t("stackedTitle")}>
        <ProvinceStackedChart stats={top10} label={t("stackedTitle")} />
      </Section>
      <p className="text-xs text-muted">
        {t("excluded", { count: withoutProvince, missing: meta.plantsWithoutPower })}
      </p>
    </div>
  );
}
