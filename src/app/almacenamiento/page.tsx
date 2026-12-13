import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { BESS_COLOR, type MappedBess } from "@/components/maps/bess-map";
import { BessMapLoader } from "@/components/maps/bess-map-loader";
import { BarList } from "@/components/ui/bar-list";
import { KpiCard } from "@/components/ui/kpi-card";
import { Section } from "@/components/ui/section";
import { bess } from "@/lib/data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Storage");
  return { title: t("title"), description: t("description") };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const awarded = sum(bess.programs.map((p) => p.awardedMw));
const gba = bess.programs.find((p) => p.id === "almagba");
const gbaProjects = bess.projects.filter((p) => p.program === "almagba");
const mw2026 = sum(gbaProjects.filter((p) => p.expected.startsWith("2026")).map((p) => p.mw));
const mw2027 = sum(gbaProjects.filter((p) => p.expected === "2027").map((p) => p.mw));
const sadi = bess.programs.find((p) => p.id === "almasadi");
const undetailed = (gba?.awardedMw ?? 0) - (gba?.namedMw ?? 0);
const mapped = bess.projects.filter((p): p is MappedBess => p.lat !== null && p.lon !== null);

export default async function StoragePage() {
  const t = await getTranslations("Storage");
  const format = await getFormatter();
  const n = (v: number) => format.number(v, { maximumFractionDigits: 1 });

  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="mt-1 text-muted">{t("description")}</p>
      </header>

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

      <Section title={t("mapTitle")} description={t("mapDescription")}>
        <div className="h-[55vh] min-h-96 overflow-hidden rounded-xl border border-border">
          <BessMapLoader projects={mapped} />
        </div>
        <p className="mt-2 text-xs text-muted">
          {t("mapNote", { count: bess.projects.length - mapped.length })}
        </p>
      </Section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Section title={t("yearTitle")} description={t("yearDescription")}>
          <BarList
            rows={[
              {
                label: t("yearDec2026"),
                value: mw2026,
                display: `${n(mw2026)} MW`,
                color: BESS_COLOR,
              },
              {
                label: t("year2027"),
                value: mw2027,
                display: `${n(mw2027)} MW`,
                color: BESS_COLOR,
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

        <Section title={t("sadiTitle")} description={t("sadiDescription")}>
          <BarList
            rows={bess.sadiRegions.map((r) => ({
              label: t(`region_${r.region}` as "region_noa"),
              value: r.mw,
              display: `${n(r.mw)} MW`,
              color: "#64748b",
            }))}
          />
          <p className="mt-3 text-xs text-muted">
            {t("sadiCompanies", {
              list: bess.sadiCompanies.map((c) => `${c.company} (${c.projects})`).join(", "),
            })}
          </p>
        </Section>
      </div>

      <Section title={t("tableTitle")} description={t("tableDescription")}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-muted">
              <tr className="border-b border-border">
                <th className="py-2 pr-4 font-medium">{t("colProject")}</th>
                <th className="py-2 pr-4 font-medium">{t("colCompany")}</th>
                <th className="py-2 pr-4 text-right font-medium">MW</th>
                <th className="py-2 pr-4 text-right font-medium">MWh</th>
                <th className="py-2 pr-4 font-medium">{t("colDistributor")}</th>
                <th className="py-2 font-medium">{t("colExpected")}</th>
              </tr>
            </thead>
            <tbody>
              {gbaProjects.map((p) => (
                <tr key={p.id} className="border-b border-border/60">
                  <td className="py-2 pr-4">{p.name}</td>
                  <td className="py-2 pr-4">{p.company}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{n(p.mw)}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{p.mwh ? n(p.mwh) : "—"}</td>
                  <td className="py-2 pr-4">{p.distributor ?? "—"}</td>
                  <td className="py-2">{p.expected}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-muted">
          {t("tableNote", { named: n(gba?.namedMw ?? 0), total: n(gba?.awardedMw ?? 0) })}
        </p>
      </Section>

      <Section title={t("sourcesTitle")} description={t("sourcesText")}>
        <ul className="list-disc space-y-1 pl-5 text-sm">
          {bess.sources.map((s) => (
            <li key={s.id}>
              <a className="underline hover:text-accent" href={s.url}>
                {s.name}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted">{bess.operatingNote}</p>
      </Section>
    </div>
  );
}
