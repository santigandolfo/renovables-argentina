"use client";

import { useTranslations } from "next-intl";
import { TECH_COLOR, type TechKey } from "@/lib/technologies";

export function TechLegend({ techs }: { techs: readonly TechKey[] }) {
  const t = useTranslations("Tech");
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {techs.map((tech) => (
        <li key={tech} className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="inline-block size-2.5 rounded-full"
            style={{ backgroundColor: TECH_COLOR[tech] }}
          />
          {t(tech)}
        </li>
      ))}
    </ul>
  );
}
