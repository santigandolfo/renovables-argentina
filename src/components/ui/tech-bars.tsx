import { useFormatter, useTranslations } from "next-intl";
import { TECH_COLOR, type TechKey } from "@/lib/technologies";

export interface TechBarRow {
  tech: TechKey;
  value: number;
  /** Optional text shown instead of the formatted value. */
  label?: string;
}

/** Horizontal bars in plain HTML: renders on the server with no client JS. */
export function TechBars({ rows, unit }: { rows: TechBarRow[]; unit: string }) {
  const t = useTranslations("Tech");
  const format = useFormatter();
  const max = Math.max(...rows.map((r) => r.value), 1);

  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.tech}>
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span>{t(row.tech)}</span>
            <span className="tabular-nums text-muted-foreground">
              {row.label ?? `${format.number(row.value, { maximumFractionDigits: 0 })} ${unit}`}
            </span>
          </div>
          <div className="mt-1 h-2.5 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full"
              style={{
                width: `${(row.value / max) * 100}%`,
                backgroundColor: TECH_COLOR[row.tech],
              }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
