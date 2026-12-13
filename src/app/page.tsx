import type { Metadata } from "next";
import Link from "next/link";
import { useFormatter, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { JsonLd } from "@/components/json-ld";
import { BarList } from "@/components/ui/bar-list";
import { KpiCard } from "@/components/ui/kpi-card";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import { TechBars } from "@/components/ui/tech-bars";
import { API_ENDPOINTS, apiDescription, apiUrl } from "@/lib/api";
import { SITE_URL } from "@/lib/constants";
import {
  latestOfficialCapacity,
  meta,
  officialCapacity,
  plants,
  projects,
  provinces,
} from "@/lib/data";
import { pipelineByTech, renewableMw, statsByProvince } from "@/lib/data/aggregate";
import { numberFormats } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import { TECH_KEYS } from "@/lib/technologies";

const { asOf, sourceId, byTech, totalMw: total } = latestOfficialCapacity;
const totalsSource = officialCapacity.sources.find((s) => s.id === sourceId);
const renewable = renewableMw(byTech);
const pipeline = pipelineByTech(projects);
const pipelineCount = pipeline.reduce((sum, r) => sum + r.count, 0);
const pipelineMw = pipeline.reduce((sum, r) => sum + r.mw, 0);
const topProvinces = statsByProvince(plants, provinces)
  .filter((p) => p.renewableMw > 0)
  .sort((a, b) => b.renewableMw - a.renewableMw)
  .slice(0, 6);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({ description: t("description"), path: "/" });
}

export default function Home() {
  const tm = useTranslations("Metadata");
  const t = useTranslations("Home");
  const tc = useTranslations("Common");
  const format = useFormatter();
  const date = format.dateTime(new Date(`${asOf}-01T12:00:00Z`), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const { int, percent } = numberFormats(format);

  const explore = [
    { href: "/mapa", title: t("exploreMap"), text: t("exploreMapText") },
    { href: "/provincias", title: t("exploreProvinces"), text: t("exploreProvincesText") },
    { href: "/evolucion", title: t("exploreEvolution"), text: t("exploreEvolutionText") },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: tm("title"),
        url: SITE_URL,
        inLanguage: "es-AR",
        description: tm("description"),
      },
      {
        "@type": "Dataset",
        name: t("title"),
        description: tm("description"),
        url: SITE_URL,
        inLanguage: "es-AR",
        isAccessibleForFree: true,
        spatialCoverage: "Argentina",
        temporalCoverage: `${officialCapacity.entries[0].year}/${latestOfficialCapacity.year}`,
        dateModified: meta.generatedAt,
        keywords: [
          "energía renovable",
          "potencia instalada",
          "Argentina",
          "CAMMESA",
          "almacenamiento",
        ],
        isBasedOn: meta.sources.map((source) => source.url),
        distribution: API_ENDPOINTS.map((e) => ({
          "@type": "DataDownload",
          encodingFormat: "application/json",
          contentUrl: apiUrl(e.path),
          description: apiDescription(e.id),
        })),
      },
    ],
  };

  return (
    <div className="space-y-8">
      <JsonLd data={jsonLd} />
      <PageHeader title={t("title")} description={t("subtitle")} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          label={t("kpiRenewable")}
          value={`${int(renewable)} ${tc("mw")}`}
          hint={t("kpiRenewableHint", { date })}
        />
        <KpiCard
          label={t("kpiShare")}
          value={percent(renewable / total)}
          hint={t("kpiShareHint", { date })}
        />
        <KpiCard
          label={t("kpiTotal")}
          value={`${int(total)} ${tc("mw")}`}
          hint={t("kpiTotalHint", { date })}
        />
        <KpiCard
          label={t("kpiPipeline")}
          value={int(pipelineCount)}
          hint={t("kpiPipelineHint", { count: int(pipelineCount), mw: int(pipelineMw) })}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={t("byTechTitle", { date })} info={t("byTechDescription")}>
          <TechBars
            unit={tc("mw")}
            rows={TECH_KEYS.map((tech) => ({ tech, value: byTech[tech] })).sort(
              (a, b) => b.value - a.value,
            )}
          />
        </Section>

        <Section title={t("topProvincesTitle")} info={t("topProvincesDescription")}>
          <BarList
            rows={topProvinces.map((p) => ({
              label: p.name,
              value: p.renewableMw,
              display: `${int(p.renewableMw)} ${tc("mw")}`,
              color: "var(--primary)",
            }))}
          />
        </Section>
      </div>

      <section aria-labelledby="explore">
        <h2 id="explore" className="mb-3 text-lg font-semibold">
          {t("exploreTitle")}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {explore.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary"
            >
              <h3 className="font-medium">{card.title} →</h3>
              <p className="mt-1 text-sm text-muted-foreground">{card.text}</p>
            </Link>
          ))}
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        {t("dataNote", { count: meta.plantsWithoutPower })}{" "}
        <a className="underline hover:text-foreground" href={totalsSource?.url}>
          {totalsSource?.name}
        </a>
      </p>
    </div>
  );
}
