"use client";

import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { TECH_COLOR, TECH_KEYS, type TechKey } from "@/lib/technologies";
import type { MapPlant, MapProject } from "./types";

const PlantsMap = dynamic(() => import("./plants-map"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

function MapSkeleton() {
  const t = useTranslations("Common");
  return <div className="grid h-full place-items-center text-sm text-muted">{t("loading")}</div>;
}

export function PlantsExplorer({
  plants,
  projects,
}: {
  plants: MapPlant[];
  projects: MapProject[];
}) {
  const t = useTranslations("Map");
  const tt = useTranslations("Tech");
  const [enabled, setEnabled] = useState<Set<TechKey>>(new Set(TECH_KEYS));
  const [showProjects, setShowProjects] = useState(false);

  const visiblePlants = useMemo(() => plants.filter((p) => enabled.has(p.tech)), [plants, enabled]);
  const visibleProjects = useMemo(
    () => (showProjects ? projects.filter((p) => enabled.has(p.tech)) : []),
    [projects, enabled, showProjects],
  );

  const toggle = (tech: TechKey) =>
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(tech)) next.delete(tech);
      else next.add(tech);
      return next;
    });

  return (
    <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
      <fieldset className="order-2 h-fit space-y-3 rounded-xl border border-border bg-surface p-4 lg:order-1">
        <legend className="px-1 text-sm font-semibold">{t("technologies")}</legend>
        {TECH_KEYS.map((tech) => (
          <label key={tech} className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={enabled.has(tech)}
              onChange={() => toggle(tech)}
              className="size-4"
              style={{ accentColor: TECH_COLOR[tech] }}
            />
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-full"
              style={{ backgroundColor: TECH_COLOR[tech] }}
            />
            {tt(tech)}
          </label>
        ))}
        <hr className="border-border" />
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <input
            type="checkbox"
            checked={showProjects}
            onChange={(e) => setShowProjects(e.target.checked)}
            className="mt-0.5 size-4"
          />
          {t("showProjects")}
        </label>
        {showProjects ? <p className="text-xs text-muted">{t("projectsLegend")}</p> : null}
        <p className="text-xs text-muted" aria-live="polite">
          {t("visible", { count: visiblePlants.length })}
        </p>
      </fieldset>

      <div className="order-1 space-y-2 lg:order-2">
        <div className="h-[65vh] min-h-96 overflow-hidden rounded-xl border border-border">
          <PlantsMap plants={visiblePlants} projects={visibleProjects} />
        </div>
        <p className="text-xs text-muted">{t("basemap")}</p>
      </div>
    </div>
  );
}
