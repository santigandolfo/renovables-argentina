import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ShareLineChart } from "@/components/charts/share-line-chart";
import { StackedChart } from "@/components/charts/stacked-chart";
import { Section } from "@/components/ui/section";
import { TechBars } from "@/components/ui/tech-bars";
import {
  curatedGeneration,
  generationHistory,
  officialCapacity,
  officialGeneration,
  projects,
  renewableMix,
} from "@/lib/data";
import { pipelineByTech, renewableMw, totalMw } from "@/lib/data/aggregate";
import { RENEWABLE_TECHS, TECH_KEYS } from "@/lib/technologies";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Evolution");
  return { title: t("title"), description: t("description") };
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** One entry per year-end (plus the latest month); 2023 has no readable source and stays empty. */
const capacityLabel = (e: { year: number }) => String(e.year);

const withGap = <T extends { x: string }>(rows: T[]): ({ x: string } | T)[] => {
  const out: ({ x: string } | T)[] = [];
  for (const row of rows) {
    const prev = out.length ? Number(out[out.length - 1].x.slice(0, 4)) : null;
    const year = Number(row.x.slice(0, 4));
    if (prev !== null && year - prev > 1) {
      for (let y = prev + 1; y < year; y++) out.push({ x: String(y) });
    }
    out.push(row);
  }
  return out;
};

const capacityData = withGap(
  officialCapacity.entries.map((e) => ({
    x: capacityLabel(e),
    ...Object.fromEntries(RENEWABLE_TECHS.map((t) => [t, e.byTech[t]])),
  })),
);

const capacityShare = withGap(
  officialCapacity.entries.map((e) => ({
    x: capacityLabel(e),
    capacity: round1((renewableMw(e.byTech) / e.totalMw) * 100),
  })),
);

/** Share of generated energy (GWh); 2012-2019 from CAMMESA by technology, 2020+ from Ambiente. */
const generationShare = [
  ...generationHistory.map((y) => {
    const total = totalMw(y.byTech);
    const renewable = renewableMw(y.byTech) + y.byTech.hydro_large;
    return {
      x: y.year,
      renewable: round1((renewable / total) * 100),
      nuclear: round1((y.byTech.nuclear / total) * 100),
      clean: round1(((renewable + y.byTech.nuclear) / total) * 100),
    };
  }),
  ...officialGeneration.map((y) => {
    // The published 2024 total is 3,000 GWh below the sum of its parts, so the parts are summed.
    const total = y.thermalGwh + y.nuclearGwh + y.renewableGwh;
    return {
      x: y.year,
      renewable: round1((y.renewableGwh / total) * 100),
      nuclear: round1((y.nuclearGwh / total) * 100),
      clean: round1(((y.renewableGwh + y.nuclearGwh) / total) * 100),
    };
  }),
];

const toTwh = (gwh: number) => Math.round(gwh / 100) / 10;

/** Annual TWh by technology: 2012-2019 from the open CAMMESA dataset, later years curated; 2023 stays empty. */
const generationData = withGap(
  [
    ...generationHistory.map((y) => ({ year: y.year, byTech: y.byTech })),
    ...curatedGeneration.entries.map((e) => ({ year: e.year, byTech: e.byTech })),
  ].map((y) => ({
    x: String(y.year),
    ...Object.fromEntries(TECH_KEYS.map((t) => [t, toTwh(y.byTech[t])])),
  })),
);

const mixData = renewableMix.years.map((year, i) => ({
  x: year,
  ...Object.fromEntries(RENEWABLE_TECHS.map((t) => [t, renewableMix.shares[t]?.[i] ?? 0])),
}));

const pipeline = pipelineByTech(projects);

export default async function EvolutionPage() {
  const t = await getTranslations("Evolution");
  const tc = await getTranslations("Common");
  const label = (title: string) => t("chartLabel", { title });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-1 max-w-3xl text-muted">{t("description")}</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={t("capacityTitle")} description={t("capacityDescription")}>
          <StackedChart
            kind="bar"
            data={capacityData}
            techs={RENEWABLE_TECHS}
            unit={tc("mw")}
            label={label(t("capacityTitle"))}
          />
        </Section>

        <Section title={t("capacityShareTitle")} description={t("capacityShareDescription")}>
          <ShareLineChart
            data={capacityShare}
            series={[{ key: "capacity", label: t("capacityShareTitle"), color: "#15803d" }]}
            label={label(t("capacityShareTitle"))}
          />
        </Section>

        <Section title={t("shareTitle")} description={t("shareDescription")}>
          <ShareLineChart
            data={generationShare}
            series={[
              { key: "clean", label: t("shareClean"), color: "#0d9488" },
              { key: "renewable", label: t("shareRenewable"), color: "#16a34a" },
              { key: "nuclear", label: t("shareNuclear"), color: "#a855f7" },
            ]}
            label={label(t("shareTitle"))}
          />
        </Section>

        <Section title={t("generationTitle")} description={t("generationDescription")}>
          <StackedChart
            kind="bar"
            data={generationData}
            techs={TECH_KEYS}
            unit={tc("twh")}
            label={label(t("generationTitle"))}
          />
        </Section>

        <Section title={t("mixTitle")} description={t("mixDescription")}>
          <StackedChart
            kind="bar"
            percent
            data={mixData}
            techs={RENEWABLE_TECHS}
            unit="%"
            label={label(t("mixTitle"))}
          />
        </Section>

        <Section title={t("pipelineTitle")} description={t("pipelineDescription")}>
          <TechBars
            unit={tc("mw")}
            rows={pipeline.map((r) => ({
              tech: r.tech,
              value: r.mw,
              label: `${Math.round(r.mw)} ${tc("mw")} · ${r.count} ${t("projects")}`,
            }))}
          />
        </Section>
      </div>
    </div>
  );
}
