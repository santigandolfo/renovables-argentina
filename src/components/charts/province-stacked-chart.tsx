"use client";

import { useFormatter, useTranslations } from "next-intl";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { TechLegend } from "@/components/ui/tech-legend";
import type { ProvinceStat } from "@/lib/data/aggregate";
import { numberFormats } from "@/lib/format";
import { RENEWABLE_TECHS, TECH_COLOR } from "@/lib/technologies";
import { ChartDataTable } from "./chart-data-table";
import { ChartFrame } from "./chart-frame";

export function ProvinceStackedChart({ stats, label }: { stats: ProvinceStat[]; label: string }) {
  const tt = useTranslations("Tech");
  const tc = useTranslations("Common");
  const format = useFormatter();
  const { int } = numberFormats(format);

  const data = stats.map((s) => ({ name: s.name, ...s.byTech }));

  return (
    <div className="space-y-3">
      <TechLegend techs={RENEWABLE_TECHS} />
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
                tt(name as (typeof RENEWABLE_TECHS)[number]),
              ]}
              contentStyle={{
                background: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: 8,
              }}
            />
            {RENEWABLE_TECHS.map((tech) => (
              <Bar key={tech} dataKey={tech} stackId="a" fill={TECH_COLOR[tech]} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartFrame>
      <ChartDataTable
        columns={[tc("province"), ...RENEWABLE_TECHS.map((tech) => tt(tech))]}
        rows={stats.map((s) => [
          s.name,
          ...RENEWABLE_TECHS.map((tech) => `${int(s.byTech[tech])} ${tc("mw")}`),
        ])}
        csv={{
          name: label,
          rows: stats.map((s) => [s.name, ...RENEWABLE_TECHS.map((tech) => s.byTech[tech])]),
        }}
      />
    </div>
  );
}
