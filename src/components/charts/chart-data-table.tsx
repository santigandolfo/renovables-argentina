"use client";

import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

type CsvCell = string | number | null | undefined;

const csvEscape = (cell: CsvCell) => {
  const text = cell === null || cell === undefined ? "" : String(cell);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Collapsed table with the numbers behind a chart, for screen readers, crawlers and curious
 * readers. `csv` holds the raw (unformatted) values of the same rows for download.
 */
export function ChartDataTable({
  columns,
  rows,
  csv,
}: {
  columns: string[];
  rows: string[][];
  csv?: { name: string; rows: CsvCell[][] };
}) {
  const t = useTranslations("Common");

  const download = () => {
    if (!csv) return;
    const text = [columns, ...csv.rows].map((r) => r.map(csvEscape).join(",")).join("\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${text}`], { type: "text/csv;charset=utf-8" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `${slug(csv.name)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
        {t("viewData")}
      </summary>
      {csv ? (
        <Button type="button" variant="outline" size="xs" className="mt-2" onClick={download}>
          <Download aria-hidden="true" />
          {t("downloadCsv")}
        </Button>
      ) : null}
      <div className="mt-2 max-h-80 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c, i) => (
                <TableHead key={c} className={i > 0 ? "text-right" : undefined}>
                  {c}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row[0]}>
                {row.map((cell, i) => (
                  <TableCell
                    key={columns[i]}
                    className={i > 0 ? "text-right tabular-nums" : "font-medium"}
                  >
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
