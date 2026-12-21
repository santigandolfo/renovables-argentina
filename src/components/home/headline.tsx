"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useDefinition } from "@/components/definition/definition-provider";
import { BarList } from "@/components/ui/bar-list";
import { KpiCard } from "@/components/ui/kpi-card";
import { Section } from "@/components/ui/section";
import { type ByTech, sumTechs } from "@/lib/data/aggregate";
import { numberFormats } from "@/lib/format";

/** The four headline figures; the first two follow the chosen definition of "renewable". */
export function HeadlineKpis({
  byTech,
  total,
  date,
  pipelineCount,
  pipelineMw,
}: {
  byTech: ByTech;
  total: number;
  /** Month of the CAMMESA report, already formatted. */
  date: string;
  pipelineCount: number;
  pipelineMw: number;
}) {
  const t = useTranslations("Home");
  const td = useTranslations("Definition");
  const tc = useTranslations("Common");
  const { int, percent } = numberFormats(useFormatter());
  const { definition, techs } = useDefinition();
  const mw = sumTechs(byTech, techs);
  const kind = td(`kind_${definition}`);

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <KpiCard
        label={t("kpiRenewable", { kind })}
        value={`${int(mw)} ${tc("mw")}`}
        hint={t("kpiRenewableHint", { date })}
      />
      <KpiCard
        label={t("kpiShare", { kind })}
        value={percent(mw / total)}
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
  );
}

/** Provinces with the most capacity under the chosen definition. */
export function TopProvinces({ provinces }: { provinces: { name: string; byTech: ByTech }[] }) {
  const t = useTranslations("Home");
  const td = useTranslations("Definition");
  const tc = useTranslations("Common");
  const { int } = numberFormats(useFormatter());
  const { definition, techs } = useDefinition();

  const rows = provinces
    .map((p) => ({ name: p.name, mw: sumTechs(p.byTech, techs) }))
    .filter((p) => p.mw > 0)
    .sort((a, b) => b.mw - a.mw)
    .slice(0, 6);

  return (
    <Section
      title={t("topProvincesTitle", { kind: td(`kind_${definition}`) })}
      info={t("topProvincesDescription")}
    >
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
