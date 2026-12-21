"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useDefinition } from "@/components/definition/definition-provider";
import { Section } from "@/components/ui/section";
import { TechLegend } from "@/components/ui/tech-legend";
import { type ProvinceStat, sumTechs } from "@/lib/data/aggregate";
import { numberFormats } from "@/lib/format";
import { TECH_COLOR, type TechKey } from "@/lib/technologies";
import { ChartDataTable } from "./chart-data-table";
import { ChartFrame } from "./chart-frame";

/** Technology mix of the ten provinces with the most capacity under the chosen definition. */
export function ProvinceMix({ stats }: { stats: ProvinceStat[] }) {
  const t = useTranslations("Provinces");
  const td = useTranslations("Definition");
  const { definition, techs } = useDefinition();
  const title = t("stackedTitle", { kind: td(`kind_${definition}`) });
  const top10 = [...stats]
    .sort((a, b) => sumTechs(b.byTech, techs) - sumTechs(a.byTech, techs))
    .slice(0, 10);

  return (
    <Section title={title}>
      <ProvinceStackedChart stats={top10} techs={techs} label={title} />
    </Section>
  );
}

function ProvinceStackedChart({
  stats,
  techs,
  label,
}: {
  stats: ProvinceStat[];
  techs: readonly TechKey[];
  label: string;
}) {
  const tt = useTranslations("Tech");
  const tc = useTranslations("Common");
  const format = useFormatter();
  const { int } = numberFormats(format);

  const data = stats.map((s) => ({ name: s.name, ...s.byTech }));

  return (
    <div className="space-y-3">
      <TechLegend techs={techs} />
      <ChartFrame label={label} height={380}>
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: 640, height: 380 }}
        >
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid horizontal={false} strokeOpacity={0.2} />
            <XAxis
              type="number"
              tick={{ fontSize: 12 }}
              tickFormatter={(v: number) => format.number(v)}
              unit={` ${tc("mw")}`}
            />
            <YAxis type="category" dataKey="name" width={130} tick={{ fontSize: 12 }} />
            <Tooltip
              cursor={{ fillOpacity: 0.1 }}
              formatter={(value, name) => [
                `${int(Number(value))} ${tc("mw")}`,
                tt(name as TechKey),
              ]}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
            />
            {techs.map((tech) => (
              <Bar key={tech} dataKey={tech} stackId="a" fill={TECH_COLOR[tech]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartFrame>
      <ChartDataTable
        columns={[tc("province"), ...techs.map((tech) => tt(tech))]}
        rows={stats.map((s) => [
          s.name,
          ...techs.map((tech) => `${int(s.byTech[tech])} ${tc("mw")}`),
        ])}
        csv={{
          name: label,
          rows: stats.map((s) => [s.name, ...techs.map((tech) => s.byTech[tech])]),
        }}
      />
    </div>
  );
}
