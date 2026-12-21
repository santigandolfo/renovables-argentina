import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { ProvinceStackedChart } from "@/components/charts/province-stacked-chart";
import { ProvincesExplorer } from "@/components/maps/provinces-explorer";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { latestOfficialCapacity, meta, plants, provinces } from "@/lib/data";
import { renewableMw, statsByProvince } from "@/lib/data/aggregate";
import { numberFormats } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Provinces");
  return pageMetadata({ title: t("title"), description: t("description"), path: "/provincias" });
}

const stats = statsByProvince(plants, provinces);
const listedRenewableMw = stats.reduce((sum, s) => sum + s.renewableMw, 0);
const officialRenewableMw = renewableMw(latestOfficialCapacity.byTech);
const top10 = [...stats].sort((a, b) => b.renewableMw - a.renewableMw).slice(0, 10);

export default async function ProvincesPage() {
  const t = await getTranslations("Provinces");
  const format = await getFormatter();
  const { int, percent } = numberFormats(format);
  const date = format.dateTime(new Date(`${latestOfficialCapacity.asOf}-01T12:00:00Z`), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />
      <p className="rounded-lg border border-border bg-card px-4 py-3 text-sm text-muted-foreground">
        {t("coverage", {
          listed: int(listedRenewableMw),
          share: percent(listedRenewableMw / officialRenewableMw),
          official: int(officialRenewableMw),
          date,
        })}
      </p>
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
