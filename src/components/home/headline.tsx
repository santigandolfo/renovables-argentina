"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useTechSelection } from "@/components/filters/tech-selection-provider";
import { BarList } from "@/components/ui/bar-list";
import { KpiCard } from "@/components/ui/kpi-card";
import { Section } from "@/components/ui/section";
import { TechBars } from "@/components/ui/tech-bars";
import { type ByTech, sumTechs } from "@/lib/data/aggregate";
import { numberFormats } from "@/lib/format";
import { TECH_KEYS } from "@/lib/technologies";

/** The four headline figures; the first two follow the chosen definition of "renewable". */
export function HeadlineKpis({
  byTech,
  total,
  date,
  previous,
  pipelineCount,
  pipelineMw,
}: {
  byTech: ByTech;
  total: number;
  /** Month of the CAMMESA report, already formatted. */
  date: string;
  /** Last year-end report, the reference for the change shown on the figures. */
  previous: { byTech: ByTech; total: number; year: number };
  pipelineCount: number;
  pipelineMw: number;
}) {
  const t = useTranslations("Home");
  const tc = useTranslations("Common");
  const format = useFormatter();
  const { int, percent } = numberFormats(format);
  const { techs } = useTechSelection();
  const mw = sumTechs(byTech, techs);
  const previousMw = sumTechs(previous.byTech, techs);
  const deltaMw = Math.round(mw - previousMw);
  const deltaPoints = Math.round((mw / total - previousMw / previous.total) * 1000) / 10;
  const signed = (value: number, unit: string) =>
    `${value > 0 ? "+" : ""}${format.number(value, { maximumFractionDigits: 1 })} ${unit}`;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label={t("kpiRenewable")}
        value={`${int(mw)} ${tc("mw")}`}
        trend={t("sinceYearEnd", { change: signed(deltaMw, tc("mw")), year: previous.year })}
      />
      <KpiCard
        label={t("kpiShare")}
        value={percent(mw / total)}
        trend={t("sinceYearEnd", { change: signed(deltaPoints, "pp"), year: previous.year })}
      />
      <KpiCard
        label={t("kpiTotal")}
        value={`${int(total)} ${tc("mw")}`}
        hint={t("kpiTotalHint", { date })}
      />
      <KpiCard
        label={t("kpiPipeline")}
        value={int(pipelineCount)}
        hint={t("kpiPipelineHint", { mw: int(pipelineMw) })}
      />
    </div>
  );
}

/** Provinces with the most capacity under the chosen definition. */
export function TopProvinces({ provinces }: { provinces: { name: string; byTech: ByTech }[] }) {
  const t = useTranslations("Home");
  const tc = useTranslations("Common");
  const { int } = numberFormats(useFormatter());
  const { techs } = useTechSelection();

  const rows = provinces
    .map((p) => ({ name: p.name, mw: sumTechs(p.byTech, techs) }))
    .filter((p) => p.mw > 0)
    .sort((a, b) => b.mw - a.mw)
    .slice(0, 6);

  return (
    <Section title={t("topProvincesTitle")} info={t("topProvincesDescription")}>
      <BarList
        rows={rows.map((p) => ({
          label: p.name,
          value: p.mw,
          display: `${int(p.mw)} ${tc("mw")}`,
          color: "var(--primary)",
        }))}
      />
    </Section>
  );
}

/** Capacity by technology; technologies outside the selection are drawn faded. */
export function TechBreakdown({ byTech, date }: { byTech: ByTech; date: string }) {
  const t = useTranslations("Home");
  const tc = useTranslations("Common");
  const { techs } = useTechSelection();

  return (
    <Section title={t("byTechTitle", { date })} info={t("byTechDescription")}>
      <TechBars
        unit={tc("mw")}
        rows={TECH_KEYS.map((tech) => ({
          tech,
          value: byTech[tech],
          muted: !techs.includes(tech),
        })).sort((a, b) => b.value - a.value)}
      />
    </Section>
  );
}
