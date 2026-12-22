import type { Metadata } from "next";
import { useFormatter, useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { TechFilter } from "@/components/filters/tech-filter";
import { HeadlineKpis, TechBreakdown, TopProvinces } from "@/components/home/headline";
import { JsonLd } from "@/components/json-ld";
import { PageHeader } from "@/components/ui/page-header";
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
import { pipelineByTech, statsByProvince } from "@/lib/data/aggregate";
import { pageMetadata } from "@/lib/seo";

const { asOf, byTech, totalMw: total } = latestOfficialCapacity;
const previousEntry = [...officialCapacity.entries]
  .reverse()
  .find((e) => e.year < latestOfficialCapacity.year);
if (!previousEntry) throw new Error("No year-end capacity entry before the latest report");
const previous = {
  byTech: previousEntry.byTech,
  total: previousEntry.totalMw,
  year: previousEntry.year,
};
const pipeline = pipelineByTech(projects);
const pipelineCount = pipeline.reduce((sum, r) => sum + r.count, 0);
const pipelineMw = pipeline.reduce((sum, r) => sum + r.mw, 0);
const provinceStats = statsByProvince(plants, provinces).map(({ name, byTech }) => ({
  name,
  byTech,
}));

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({ description: t("description"), path: "/" });
}

export default function Home() {
  const tm = useTranslations("Metadata");
  const t = useTranslations("Home");
  const _tc = useTranslations("Common");
  const format = useFormatter();
  const date = format.dateTime(new Date(`${asOf}-01T12:00:00Z`), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });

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
      <PageHeader title={t("title")} />

      <TechFilter />

      <HeadlineKpis
        byTech={byTech}
        total={total}
        date={date}
        previous={previous}
        pipelineCount={pipelineCount}
        pipelineMw={pipelineMw}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <TechBreakdown byTech={byTech} date={date} />

        <TopProvinces provinces={provinceStats} />
      </div>
    </div>
  );
}
