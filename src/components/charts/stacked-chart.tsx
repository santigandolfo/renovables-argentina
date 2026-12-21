"use client";

import { useFormatter, useTranslations } from "next-intl";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TechLegend } from "@/components/ui/tech-legend";
import { numberFormats } from "@/lib/format";
import { TECH_COLOR, type TechKey } from "@/lib/technologies";
import { ChartDataTable } from "./chart-data-table";
import { ChartFrame } from "./chart-frame";
import { tooltipStyle } from "./tooltip-style";

interface Props {
  kind: "area" | "bar";
  /** Rows with an `x` field plus one numeric field per tech key. */
  data: ({ x: string | number } & Partial<Record<TechKey, number>>)[];
  techs: readonly TechKey[];
  label: string;
  unit: string;
  /** Format numbers as percentages of 100 instead of absolute values. */
  percent?: boolean;
  height?: number;
}

export function StackedChart({ kind, data, techs, label, unit, percent, height = 320 }: Props) {
  const tt = useTranslations("Tech");
  const tc = useTranslations("Common");
  const format = useFormatter();
  const { int, points } = numberFormats(format);

  const fmt = (v: number) => (percent ? points(v) : `${int(v)} ${unit}`);

  const common = (
    <>
      <CartesianGrid vertical={false} strokeOpacity={0.2} />
      <XAxis dataKey="x" tick={{ fontSize: 12 }} minTickGap={32} />
      <YAxis
        tick={{ fontSize: 12 }}
        tickFormatter={int}
        width={56}
        domain={percent ? [0, 100] : undefined}
        ticks={percent ? [0, 25, 50, 75, 100] : undefined}
      />
      <Tooltip
        cursor={{ fillOpacity: 0.1 }}
        contentStyle={tooltipStyle}
        formatter={(value, name) => [fmt(Number(value)), tt(name as TechKey)]}
      />
    </>
  );

  return (
    <div className="space-y-3">
      <TechLegend techs={techs} />
      <ChartFrame label={label} height={height}>
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height }}>
          {kind === "area" ? (
            <AreaChart data={data}>
              {common}
              {techs.map((tech) => (
                <Area
                  key={tech}
                  type="monotone"
                  dataKey={tech}
                  stackId="a"
                  stroke={TECH_COLOR[tech]}
                  fill={TECH_COLOR[tech]}
                  fillOpacity={0.85}
                />
              ))}
            </AreaChart>
          ) : (
            <BarChart data={data}>
              {common}
              {techs.map((tech) => (
                <Bar key={tech} dataKey={tech} stackId="a" fill={TECH_COLOR[tech]} />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>
      </ChartFrame>
      <ChartDataTable
        columns={[tc("period"), ...techs.map((tech) => tt(tech))]}
        rows={data.map((row) => [
          String(row.x),
          ...techs.map((tech) => (row[tech] === undefined ? "—" : fmt(row[tech]))),
        ])}
        csv={{ name: label, rows: data.map((row) => [row.x, ...techs.map((tech) => row[tech])]) }}
      />
    </div>
  );
}
