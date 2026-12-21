"use client";

import dynamic from "next/dynamic";
import { useFormatter, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TechBars } from "@/components/ui/tech-bars";
import type { ProvinceStat } from "@/lib/data/aggregate";
import type { ProvinceCollection } from "@/lib/data/schemas";
import { numberFormats } from "@/lib/format";
import { TECH_KEYS } from "@/lib/technologies";
import { useColorScheme } from "@/lib/use-color-scheme";
import { BasemapPreconnect } from "./basemap-preconnect";
import { RAMP } from "./ramp";

const ProvincesMap = dynamic(() => import("./provinces-map"), {
  ssr: false,
  loading: () => <div className="h-full" />,
});

type Metric = "renewableMw" | "renewableShare" | "totalMw";
const METRICS: Metric[] = ["renewableMw", "renewableShare", "totalMw"];

export function ProvincesExplorer({
  stats,
  geojson,
}: {
  stats: ProvinceStat[];
  geojson: ProvinceCollection;
}) {
  const t = useTranslations("Provinces");
  const tc = useTranslations("Common");
  const format = useFormatter();
  const metricLabel = (m: Metric) =>
    ({
      renewableMw: t("metricRenewableMw"),
      renewableShare: t("metricRenewableShare"),
      totalMw: t("metricTotalMw"),
    })[m];
  const scheme = useColorScheme();
  const [metric, setMetric] = useState<Metric>("renewableMw");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Metric and province live in the URL (?indicador=&provincia=) so views can be shared.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const m = METRICS.find((x) => x === params.get("indicador"));
    const id = params.get("provincia");
    if (m) setMetric(m);
    if (id && stats.some((s) => s.id === id)) setSelectedId(id);
  }, [stats]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (metric === METRICS[0]) params.delete("indicador");
    else params.set("indicador", metric);
    if (selectedId) params.set("provincia", selectedId);
    else params.delete("provincia");
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [metric, selectedId]);

  const { int, percent: pct } = numberFormats(format);
  const show = (s: ProvinceStat) =>
    metric === "renewableShare" ? pct(s.renewableShare) : `${int(s[metric])} ${tc("mw")}`;

  const ranked = useMemo(() => [...stats].sort((a, b) => b[metric] - a[metric]), [stats, metric]);
  const values = useMemo(
    () => Object.fromEntries(stats.map((s) => [s.id, s[metric]])),
    [stats, metric],
  );
  const selected = stats.find((s) => s.id === selectedId) ?? null;
  const maxValue = Math.max(ranked[0]?.[metric] ?? 0, 0.0001);

  return (
    <div className="space-y-4">
      <BasemapPreconnect />
      <div className="flex flex-wrap items-center gap-2">
        <Label htmlFor="metric">{t("metric")}</Label>
        <Select value={metric} onValueChange={(v) => setMetric(v as Metric)}>
          <SelectTrigger id="metric" className="w-64 max-w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {METRICS.map((m) => (
              <SelectItem key={m} value={m}>
                {metricLabel(m)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-2">
          <div className="h-[60vh] min-h-96 overflow-hidden rounded-xl border border-border">
            <ProvincesMap
              geojson={geojson}
              values={values}
              selectedId={selectedId}
              onSelect={setSelectedId}
              label={t("mapLabel")}
            />
          </div>
          <div
            className="flex items-center gap-2 text-xs text-muted-foreground"
            role="img"
            aria-label={`${t("legend")}: 0 – ${show({ ...ranked[0], [metric]: maxValue })}`}
          >
            <span>0</span>
            <span
              aria-hidden
              className="h-2.5 w-40 rounded-full"
              style={{ background: `linear-gradient(to right, ${RAMP[scheme].join(", ")})` }}
            />
            <span>{show({ ...ranked[0], [metric]: maxValue })}</span>
            <span className="ml-2 flex items-center gap-1.5">
              <span aria-hidden className="inline-block h-2.5 w-2.5 rounded-full bg-border" />
              {t("legendNone")}
            </span>
          </div>
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-border bg-card p-4" aria-live="polite">
            <h2 className="text-sm font-semibold">{t("detail")}</h2>
            {selected ? (
              <div className="mt-3 space-y-3">
                <p className="text-lg font-semibold">{selected.name}</p>
                {selected.totalMw === 0 ? (
                  <p className="text-sm text-muted-foreground">{t("none")}</p>
                ) : (
                  <>
                    <dl className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <dt className="text-muted-foreground">{t("renewable")}</dt>
                        <dd className="tabular-nums">
                          {int(selected.renewableMw)} {tc("mw")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">{t("total")}</dt>
                        <dd className="tabular-nums">
                          {int(selected.totalMw)} {tc("mw")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted-foreground">{t("share")}</dt>
                        <dd className="tabular-nums">{pct(selected.renewableShare)}</dd>
                      </div>
                    </dl>
                    <p className="text-xs font-medium text-muted-foreground">{t("breakdown")}</p>
                    <TechBars
                      unit={tc("mw")}
                      rows={TECH_KEYS.filter((k) => selected.byTech[k] > 0).map((tech) => ({
                        tech,
                        value: selected.byTech[tech],
                      }))}
                    />
                  </>
                )}
              </div>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">{t("selectPrompt")}</p>
            )}
          </section>
        </aside>
      </div>

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 text-sm font-semibold">{t("ranking")}</h2>
        <ol className="grid gap-x-8 gap-y-2 md:grid-cols-2">
          {ranked.map((s, i) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => setSelectedId(s.id)}
                aria-pressed={s.id === selectedId}
                className={`w-full rounded-md px-2 py-1 text-left hover:bg-border ${
                  s.id === selectedId ? "bg-border" : ""
                }`}
              >
                <span className="flex justify-between gap-2 text-sm">
                  <span>
                    <span className="mr-2 tabular-nums text-muted-foreground">{i + 1}.</span>
                    {s.name}
                  </span>
                  <span className="tabular-nums text-muted-foreground">{show(s)}</span>
                </span>
                <span className="mt-1 block h-2 overflow-hidden rounded-full bg-border">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${(s[metric] / maxValue) * 100}%` }}
                  />
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
