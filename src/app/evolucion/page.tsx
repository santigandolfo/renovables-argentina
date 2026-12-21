import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { ShareLineChart } from "@/components/charts/share-line-chart";
import { StackedChart } from "@/components/charts/stacked-chart";
import { BarList } from "@/components/ui/bar-list";
import { PageHeader } from "@/components/ui/page-header";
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
import { pipelineByTech } from "@/lib/data/aggregate";
import { numberFormats } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";
import {
  capacityShareSeries,
  generationShareSeries,
  generationTwhSeries,
  renewableCapacitySeries,
  renewableMixSeries,
} from "@/lib/series";
import { LEY_27191_OBSERVED, LEY_27191_TARGETS } from "@/lib/targets";
import { RENEWABLE_TECHS, TECH_KEYS } from "@/lib/technologies";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Evolution");
  return pageMetadata({ title: t("title"), description: t("description"), path: "/evolucion" });
}

const capacityData = renewableCapacitySeries(officialCapacity.entries);
const capacityShare = capacityShareSeries(officialCapacity.entries);
const generationShare = generationShareSeries(generationHistory, officialGeneration);
const generationData = generationTwhSeries(generationHistory, curatedGeneration.entries);
const mixData = renewableMixSeries(renewableMix);
const pipeline = pipelineByTech(projects);

export default async function EvolutionPage() {
  const t = await getTranslations("Evolution");
  const tc = await getTranslations("Common");
  const label = (title: string) => t("chartLabel", { title });
  const { points, decimal } = numberFormats(await getFormatter());
  const finalTarget = LEY_27191_TARGETS[LEY_27191_TARGETS.length - 1];

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={t("capacityTitle")} info={t("capacityDescription")}>
          <StackedChart
            kind="bar"
            data={capacityData}
            techs={RENEWABLE_TECHS}
            unit={tc("mw")}
            label={label(t("capacityTitle"))}
          />
        </Section>

        <Section title={t("capacityShareTitle")} info={t("capacityShareDescription")}>
          <ShareLineChart
            data={capacityShare}
            series={[{ key: "capacity", label: t("capacityShareTitle"), color: "#15803d" }]}
            label={label(t("capacityShareTitle"))}
          />
        </Section>

        <Section title={t("targetTitle")} info={t("targetDescription")}>
          <BarList
            rows={[
              {
                label: t("targetGoal", { year: finalTarget.year }),
                value: finalTarget.pct,
                display: points(finalTarget.pct),
                color: "#94a3b8",
              },
              {
                label: t("targetActual", { year: LEY_27191_OBSERVED.year }),
                value: LEY_27191_OBSERVED.pct,
                display: points(LEY_27191_OBSERVED.pct),
                color: "#16a34a",
              },
            ]}
          />
          <p className="mt-3 text-xs text-muted-foreground">
            {t("targetMilestones", {
              list: LEY_27191_TARGETS.map((x) => `${x.year}: ${points(x.pct)}`).join(" · "),
              gap: decimal(finalTarget.pct - LEY_27191_OBSERVED.pct),
            })}
          </p>
        </Section>

        <Section title={t("shareTitle")} info={t("shareDescription")}>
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

        <Section title={t("generationTitle")} info={t("generationDescription")}>
          <StackedChart
            kind="bar"
            data={generationData}
            techs={TECH_KEYS}
            unit={tc("twh")}
            label={label(t("generationTitle"))}
          />
        </Section>

        <Section title={t("mixTitle")} info={t("mixDescription")}>
          <StackedChart
            kind="bar"
            percent
            data={mixData}
            techs={RENEWABLE_TECHS}
            unit="%"
            label={label(t("mixTitle"))}
          />
        </Section>

        <Section title={t("pipelineTitle")} info={t("pipelineDescription")}>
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
