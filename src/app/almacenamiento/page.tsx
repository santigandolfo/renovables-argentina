import type { Metadata } from "next";
import Link from "next/link";
import { getFormatter, getTranslations } from "next-intl/server";
import type { MappedBess } from "@/components/maps/bess-map";
import { BessMapLoader } from "@/components/maps/bess-map-loader";
import { BESS_STATUS_COLOR } from "@/components/maps/bess-status";
import { BarList } from "@/components/ui/bar-list";
import { KpiCard } from "@/components/ui/kpi-card";
import { LazyMount } from "@/components/ui/lazy-mount";
import { PageHeader } from "@/components/ui/page-header";
import { Section } from "@/components/ui/section";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { bess } from "@/lib/data";
import { numberFormats } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Storage");
  return pageMetadata({
    title: t("title"),
    description: t("description"),
    path: "/almacenamiento",
  });
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const awarded = sum(bess.programs.map((p) => p.awardedMw));
const gba = bess.programs.find((p) => p.id === "almagba");
const gbaProjects = bess.projects.filter((p) => p.program === "almagba");
const pending2026 = gbaProjects.filter(
  (p) => p.expected.startsWith("2026") && p.status !== "operating",
);
const mw2026 = sum(pending2026.map((p) => p.mw));
const mw2027 = sum(gbaProjects.filter((p) => p.expected === "2027").map((p) => p.mw));
const sadi = bess.programs.find((p) => p.id === "almasadi");
const undetailed = (gba?.awardedMw ?? 0) - (gba?.namedMw ?? 0);
const STATUS_RANK = { operating: 0, imminent: 1, planned: 2 } as const;
const tableProjects = [...gbaProjects].sort(
  (a, b) =>
    STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
    a.expected.localeCompare(b.expected) ||
    b.mw - a.mw,
);
const mapped = bess.projects.filter((p): p is MappedBess => p.lat !== null && p.lon !== null);

export default async function StoragePage() {
  const t = await getTranslations("Storage");
  const format = await getFormatter();
  const { decimal: n } = numberFormats(format);

  return (
    <div className="space-y-6">
      <PageHeader title={t("title")} description={t("description")}>
        <p className="text-sm text-muted-foreground">
          {t.rich("sourcesLink", {
            link: (chunks) => (
              <Link
                className="underline hover:text-foreground"
                href="/acerca#fuentes-almacenamiento"
              >
                {chunks}
              </Link>
            ),
          })}
        </p>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <KpiCard
          label={t("kpiOperating")}
          value={`${n(bess.operatingMw)} MW`}
          hint={t("kpiOperatingHint")}
        />
        <KpiCard
          label={t("kpiAwarded")}
          value={`${n(awarded)} MW`}
          hint={t("kpiAwardedHint", { gba: n(gba?.awardedMw ?? 0), sadi: n(sadi?.awardedMw ?? 0) })}
        />
        <KpiCard label={t("kpiNear")} value={`${n(mw2026)} MW`} hint={t("kpiNearHint")} />
      </div>

      <Section
        title={t("mapTitle")}
        info={`${t("mapDescription")} ${t("mapNote", { count: bess.projects.length - mapped.length })}`}
      >
        <div className="h-[55vh] min-h-96 overflow-hidden rounded-xl border border-border">
          <LazyMount className="h-full">
            <BessMapLoader projects={mapped} />
          </LazyMount>
        </div>
        <ul
          aria-label={t("legendLabel")}
          className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground"
        >
          {(["operating", "imminent", "planned"] as const).map((status) => (
            <li key={status} className="flex items-center gap-1.5">
              <span
                aria-hidden
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: BESS_STATUS_COLOR[status] }}
              />
              {t(`status_${status}`)}
            </li>
          ))}
        </ul>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={t("yearTitle")} info={t("yearDescription")}>
          <BarList
            rows={[
              {
                label: t("yearOperating"),
                value: bess.operatingMw,
                display: `${n(bess.operatingMw)} MW`,
                color: BESS_STATUS_COLOR.operating,
              },
              {
                label: t("yearPending2026"),
                value: mw2026,
                display: `${n(mw2026)} MW`,
                color: BESS_STATUS_COLOR.imminent,
              },
              {
                label: t("year2027"),
                value: mw2027,
                display: `${n(mw2027)} MW`,
                color: BESS_STATUS_COLOR.planned,
              },
              {
                label: t("yearUndated"),
                value: undetailed,
                display: `${n(undetailed)} MW`,
                color: "#94a3b8",
              },
              {
                label: t("yearSadi"),
                value: sadi?.awardedMw ?? 0,
                display: `${n(sadi?.awardedMw ?? 0)} MW`,
                color: "#64748b",
              },
            ]}
          />
        </Section>

        <Section title={t("sadiTitle")} info={t("sadiDescription")}>
          <BarList
            rows={bess.sadiRegions.map((r) => ({
              label: t(`region_${r.region}`),
              value: r.mw,
              display: `${n(r.mw)} MW`,
              color: "#64748b",
            }))}
          />
          <p className="mt-3 text-xs text-muted-foreground">
            {t("sadiCompanies", {
              list: bess.sadiCompanies.map((c) => `${c.company} (${c.projects})`).join(", "),
            })}
          </p>
        </Section>
      </div>

      <Section
        title={t("tableTitle")}
        info={`${t("tableDescription")} ${t("tableNote", { named: n(gba?.namedMw ?? 0), total: n(gba?.awardedMw ?? 0) })}`}
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("colProject")}</TableHead>
              <TableHead>{t("colCompany")}</TableHead>
              <TableHead className="text-right">MW</TableHead>
              <TableHead className="text-right">MWh</TableHead>
              <TableHead>{t("colDistributor")}</TableHead>
              <TableHead>{t("colExpected")}</TableHead>
              <TableHead>{t("colStatus")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {tableProjects.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <TableCell>{p.company}</TableCell>
                <TableCell className="text-right tabular-nums">{n(p.mw)}</TableCell>
                <TableCell className="text-right tabular-nums">{p.mwh ? n(p.mwh) : "—"}</TableCell>
                <TableCell>{p.distributor ?? "—"}</TableCell>
                <TableCell>{p.expected}</TableCell>
                <TableCell>{t(`status_${p.status}`)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>
    </div>
  );
}
