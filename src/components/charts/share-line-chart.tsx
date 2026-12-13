"use client";

import { useFormatter } from "next-intl";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartFrame } from "./chart-frame";
import { tooltipStyle } from "./tooltip-style";

export interface ShareSeries {
  key: string;
  label: string;
  color: string;
}

interface Props {
  data: ({ x: string | number } & Record<string, number | string | undefined>)[];
  series: ShareSeries[];
  label: string;
  height?: number;
}

/** Line chart of percentages (0-100); gaps in a series are left unconnected. */
export function ShareLineChart({ data, series, label, height = 320 }: Props) {
  const format = useFormatter();
  const pct = (v: number) => `${format.number(v, { maximumFractionDigits: 1 })} %`;

  return (
    <ChartFrame label={label} height={height}>
      <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 640, height }}>
        <LineChart data={data}>
          <CartesianGrid vertical={false} strokeOpacity={0.2} />
          <XAxis dataKey="x" tick={{ fontSize: 12 }} minTickGap={24} />
          <YAxis
            tick={{ fontSize: 12 }}
            width={48}
            domain={[0, "auto"]}
            tickFormatter={(v: number) => `${v}%`}
          />
          <Tooltip contentStyle={tooltipStyle} formatter={(value) => pct(Number(value))} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          {series.map((s) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color}
              strokeWidth={2.5}
              dot={{ r: 3 }}
              connectNulls={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </ChartFrame>
  );
}
