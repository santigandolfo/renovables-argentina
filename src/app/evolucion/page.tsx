import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { ShareLineChart } from "@/components/charts/share-line-chart";
import { StackedChart } from "@/components/charts/stacked-chart";
import { Section } from "@/components/ui/section";
import { TechBars } from "@/components/ui/tech-bars";
import {
  capacityHistory,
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

const capacityData = capacityHistory.map((p) => ({
  x: p.period,
  ...Object.fromEntries(RENEWABLE_TECHS.map((t) => [t, p.byTech[t]])),
}));

const capacityShare = capacityHistory.map((p) => ({
  x: p.period,
  capacity: round1((renewableMw(p.byTech) / totalMw(p.byTech)) * 100),
}));

const generationShare = [
  ...generationHistory.map((y) => {
    const total = totalMw(y.byTech);
    return {
      x: y.year,
      withHydro: round1(((renewableMw(y.byTech) + y.byTech.hydro_large) / total) * 100),
      law: round1((renewableMw(y.byTech) / total) * 100),
    };
  }),
  ...officialGeneration.map((y) => ({
    x: y.year,
    withHydro: round1((y.renewableGwh / y.totalGwh) * 100),
  })),
];

const generationData = generationHistory.map((y) => ({
  x: y.year,
  ...Object.fromEntries(TECH_KEYS.map((t) => [t, Math.round(y.byTech[t] / 100) / 10])),
}));

const mixData = renewableMix.years.map((year, i) => ({
  x: year,
  ...Object.fromEntries(RENEWABLE_TECHS.map((t) => [t, renewableMix.shares[t]?.[i] ?? 0])),
}));

const officialData = officialCapacity.years.map((y) => ({
  x: y.year,
  ...Object.fromEntries(RENEWABLE_TECHS.map((t) => [t, y.byTech[t]])),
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
            kind="area"
            data={capacityData}
            techs={RENEWABLE_TECHS}
            unit={tc("mw")}
            label={label(t("capacityTitle"))}
          />
        </Section>

        <Section title={t("officialTitle")} description={t("officialDescription")}>
          <StackedChart
            kind="bar"
            data={officialData}
            techs={RENEWABLE_TECHS}
            unit={tc("mw")}
            label={label(t("officialTitle"))}
          />
        </Section>

        <Section title={t("capacityShareTitle")}>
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
              { key: "withHydro", label: t("shareWithHydro"), color: "#4f6bed" },
              { key: "law", label: t("shareLaw"), color: "#16a34a" },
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
