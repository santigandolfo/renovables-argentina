"use client";

import { useTranslations } from "next-intl";
import { Segmented } from "@/components/ui/segmented";
import {
  matchesPreset,
  PRESETS,
  type PresetKey,
  SELECTABLE_TECHS,
  TECH_COLOR,
} from "@/lib/technologies";
import { useTechSelection } from "./tech-selection-provider";

const PRESET_KEYS = Object.keys(PRESETS) as PresetKey[];

/** Quick presets plus one toggle per technology: what the figures on the page add up. */
export function TechFilter() {
  const t = useTranslations("Filter");
  const tt = useTranslations("Tech");
  const { techs, toggle, applyPreset } = useTechSelection();
  const active = PRESET_KEYS.find((p) => matchesPreset(techs, p)) ?? null;

  return (
    <fieldset className="space-y-2 border-0 p-0">
      <legend className="sr-only">{t("label")}</legend>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span className="text-sm font-medium">{t("label")}</span>
        <Segmented
          label={t("presets")}
          value={active}
          onChange={applyPreset}
          options={PRESET_KEYS.map((p) => ({ value: p, label: t(`preset_${p}`) }))}
        />
      </div>
      <ul className="flex flex-wrap gap-2">
        {SELECTABLE_TECHS.map((tech) => {
          const on = techs.includes(tech);
          return (
            <li key={tech}>
              <button
                type="button"
                aria-pressed={on}
                onClick={() => toggle(tech)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${
                  on
                    ? "border-foreground/40 bg-accent text-foreground"
                    : "border-border text-muted-foreground hover:bg-accent/50"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="inline-block size-2.5 rounded-full"
                  style={{
                    backgroundColor: on ? TECH_COLOR[tech] : "transparent",
                    boxShadow: `inset 0 0 0 1.5px ${TECH_COLOR[tech]}`,
                  }}
                />
                {tt(tech)}
              </button>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
