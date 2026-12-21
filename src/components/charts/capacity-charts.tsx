"use client";

import { useTranslations } from "next-intl";
import { useDefinition } from "@/components/definition/definition-provider";
import { Section } from "@/components/ui/section";
import type { CapacityEntry } from "@/lib/data/schemas";
import { capacitySeries, capacityShareSeries } from "@/lib/series";
import { ShareLineChart } from "./share-line-chart";
import { StackedChart } from "./stacked-chart";

/** Installed capacity by technology and its share of the total, under the chosen definition. */
export function CapacityCharts({ entries }: { entries: CapacityEntry[] }) {
  const t = useTranslations("Evolution");
  const td = useTranslations("Definition");
  const tc = useTranslations("Common");
  const { definition, techs } = useDefinition();
  const kind = td(`kind_${definition}`);
  const title = t("capacityTitle", { kind });
  const shareTitle = t("capacityShareTitle", { kind });
  const label = (text: string) => t("chartLabel", { title: text });

  return (
    <>
      <Section title={title} info={t("capacityDescription")}>
        <StackedChart
          kind="bar"
          data={capacitySeries(entries, techs)}
          techs={techs}
          unit={tc("mw")}
          label={label(title)}
        />
      </Section>

      <Section title={shareTitle} info={t("capacityShareDescription")}>
        <ShareLineChart
          data={capacityShareSeries(entries, techs)}
          series={[{ key: "capacity", label: shareTitle, color: "#15803d" }]}
          label={label(shareTitle)}
        />
      </Section>
    </>
  );
}
