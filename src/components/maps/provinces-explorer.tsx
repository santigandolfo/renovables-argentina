"use client";

import dynamic from "next/dynamic";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { TechBars } from "@/components/ui/tech-bars";
import type { ProvinceStat } from "@/lib/data/aggregate";
import type { ProvinceCollection } from "@/lib/data/schemas";
import { TECH_KEYS } from "@/lib/technologies";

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
  const [metric, setMetric] = useState<Metric>("renewableMw");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const int = (n: number) => format.number(n, { maximumFractionDigits: 0 });
  const pct = (n: number) => format.number(n, { style: "percent", maximumFractionDigits: 1 });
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
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor="metric" className="text-sm font-medium">
          {t("metric")}
        </label>
        <select
          id="metric"
          value={metric}
          onChange={(e) => setMetric(e.target.value as Metric)}
          className="rounded-md border border-border bg-surface px-3 py-1.5 text-sm"
        >
          {METRICS.map((m) => (
            <option key={m} value={m}>
              {t(`metric${m[0].toUpperCase()}${m.slice(1)}` as "metricRenewableMw")}
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="h-[60vh] min-h-96 overflow-hidden rounded-xl border border-border">
          <ProvincesMap
            geojson={geojson}
            values={values}
            selectedId={selectedId}
            onSelect={setSelectedId}
            label={t("mapLabel")}
          />
        </div>

        <aside className="space-y-4">
          <section className="rounded-xl border border-border bg-surface p-4" aria-live="polite">
            <h2 className="text-sm font-semibold">{t("detail")}</h2>
            {selected ? (
              <div className="mt-3 space-y-3">
                <p className="text-lg font-semibold">{selected.name}</p>
                {selected.totalMw === 0 ? (
                  <p className="text-sm text-muted">{t("none")}</p>
                ) : (
                  <>
                    <dl className="grid grid-cols-3 gap-2 text-sm">
                      <div>
                        <dt className="text-muted">{t("renewable")}</dt>
                        <dd className="tabular-nums">
                          {int(selected.renewableMw)} {tc("mw")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted">{t("total")}</dt>
                        <dd className="tabular-nums">
                          {int(selected.totalMw)} {tc("mw")}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-muted">{t("share")}</dt>
                        <dd className="tabular-nums">{pct(selected.renewableShare)}</dd>
                      </div>
                    </dl>
                    <p className="text-xs font-medium text-muted">{t("breakdown")}</p>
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
              <p className="mt-2 text-sm text-muted">{t("selectPrompt")}</p>
            )}
          </section>
        </aside>
      </div>

      <section className="rounded-xl border border-border bg-surface p-4">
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
                    <span className="mr-2 tabular-nums text-muted">{i + 1}.</span>
                    {s.name}
                  </span>
                  <span className="tabular-nums text-muted">{show(s)}</span>
                </span>
                <span className="mt-1 block h-2 overflow-hidden rounded-full bg-border">
                  <span
                    className="block h-full rounded-full bg-accent"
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
