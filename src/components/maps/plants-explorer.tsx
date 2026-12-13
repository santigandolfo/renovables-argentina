"use client";

import { SlidersHorizontal } from "lucide-react";
import dynamic from "next/dynamic";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { ProvinceCollection } from "@/lib/data/schemas";
import { TECH_COLOR, TECH_KEYS, type TechKey } from "@/lib/technologies";
import type { MapPlant, MapProject } from "./types";

const PlantsMap = dynamic(() => import("./plants-map"), {
  ssr: false,
  loading: () => <MapSkeleton />,
});

function MapSkeleton() {
  const t = useTranslations("Common");
  return (
    <div className="grid h-full place-items-center text-sm text-muted-foreground">
      {t("loading")}
    </div>
  );
}

interface FiltersProps {
  idPrefix: string;
  enabled: Set<TechKey>;
  onToggle: (tech: TechKey) => void;
  showProjects: boolean;
  onShowProjects: (value: boolean) => void;
  visibleCount: number;
}

function Filters({
  idPrefix,
  enabled,
  onToggle,
  showProjects,
  onShowProjects,
  visibleCount,
}: FiltersProps) {
  const t = useTranslations("Map");
  const tt = useTranslations("Tech");

  return (
    <div className="space-y-3">
      {TECH_KEYS.map((tech) => (
        <div key={tech} className="flex items-center gap-2">
          <Checkbox
            id={`${idPrefix}-${tech}`}
            checked={enabled.has(tech)}
            onCheckedChange={() => onToggle(tech)}
            style={{ "--tech": TECH_COLOR[tech] } as React.CSSProperties}
            className="border-(--tech) data-[state=checked]:border-(--tech) data-[state=checked]:bg-(--tech) data-[state=checked]:text-white dark:data-[state=checked]:bg-(--tech)"
          />
          <Label htmlFor={`${idPrefix}-${tech}`} className="cursor-pointer font-normal">
            <span
              aria-hidden="true"
              className="inline-block size-3 rounded-full"
              style={{ backgroundColor: TECH_COLOR[tech] }}
            />
            {tt(tech)}
          </Label>
        </div>
      ))}
      <hr className="border-border" />
      <div className="flex items-start gap-2">
        <Checkbox
          id={`${idPrefix}-projects`}
          checked={showProjects}
          onCheckedChange={(v) => onShowProjects(v === true)}
          className="mt-0.5"
        />
        <Label htmlFor={`${idPrefix}-projects`} className="cursor-pointer font-normal leading-snug">
          {t("showProjects")}
        </Label>
      </div>
      {showProjects ? <p className="text-xs text-muted-foreground">{t("projectsLegend")}</p> : null}
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {t("visible", { count: visibleCount })}
      </p>
    </div>
  );
}

export function PlantsExplorer({
  plants,
  projects,
  provinces,
}: {
  provinces: ProvinceCollection;
  plants: MapPlant[];
  projects: MapProject[];
}) {
  const t = useTranslations("Map");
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

  const filterProps = {
    enabled,
    onToggle: toggle,
    showProjects,
    onShowProjects: setShowProjects,
    visibleCount: visiblePlants.length,
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
      <aside className="hidden h-fit rounded-xl border border-border bg-card p-4 lg:block">
        <h2 className="mb-3 text-sm font-semibold">{t("technologies")}</h2>
        <Filters idPrefix="desktop" {...filterProps} />
      </aside>

      <div className="space-y-2">
        <div className="lg:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                <SlidersHorizontal aria-hidden="true" />
                {t("filters")}
              </Button>
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto">
              <SheetHeader>
                <SheetTitle>{t("technologies")}</SheetTitle>
                <SheetDescription className="sr-only">{t("filtersDescription")}</SheetDescription>
              </SheetHeader>
              <div className="px-4 pb-6">
                <Filters idPrefix="mobile" {...filterProps} />
              </div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="h-[65vh] min-h-96 overflow-hidden rounded-xl border border-border">
          <PlantsMap plants={visiblePlants} projects={visibleProjects} provinces={provinces} />
        </div>
        <p className="text-xs text-muted-foreground">{t("basemap")}</p>
      </div>
    </div>
  );
}
