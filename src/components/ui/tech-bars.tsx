import { useFormatter, useTranslations } from "next-intl";
import { numberFormats } from "@/lib/format";
import { TECH_COLOR, type TechKey } from "@/lib/technologies";
import { BarList } from "./bar-list";

export interface TechBarRow {
  tech: TechKey;
  value: number;
  /** Optional text shown instead of the formatted value. */
  label?: string;
  /** Draw faded, for technologies outside the current selection. */
  muted?: boolean;
}

/** Bars per technology, in the technology's color. */
export function TechBars({ rows, unit }: { rows: TechBarRow[]; unit: string }) {
  const t = useTranslations("Tech");
  const { int } = numberFormats(useFormatter());

  return (
    <BarList
      rows={rows.map((row) => ({
        label: t(row.tech),
        value: row.value,
        display: row.label ?? `${int(row.value)} ${unit}`,
        color: row.muted
          ? `color-mix(in srgb, ${TECH_COLOR[row.tech]} 30%, transparent)`
          : TECH_COLOR[row.tech],
      }))}
    />
  );
}
