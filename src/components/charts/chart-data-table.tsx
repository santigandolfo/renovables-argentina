"use client";

import { useTranslations } from "next-intl";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** Collapsed table with the numbers behind a chart, for screen readers, crawlers and curious readers. */
export function ChartDataTable({ columns, rows }: { columns: string[]; rows: string[][] }) {
  const t = useTranslations("Common");

  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
        {t("viewData")}
      </summary>
      <div className="mt-2 max-h-80 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: static column list
                <TableHead key={i} className={i > 0 ? "text-right" : undefined}>
                  {c}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row[0]}>
                {row.map((cell, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: static cell list
                  <TableCell key={i} className={i > 0 ? "text-right tabular-nums" : "font-medium"}>
                    {cell}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </details>
  );
}
