"use client";

import { useTranslations } from "next-intl";
import { useMap } from "react-map-gl/maplibre";
import type { Bounds } from "./bounds";

/** Recenters the surrounding map on the given bounds. Must render inside a map. */
export function MapResetButton({ bounds, padding = 16 }: { bounds: Bounds; padding?: number }) {
  const t = useTranslations("Common");
  const { current: map } = useMap();

  return (
    <button
      type="button"
      onClick={() => map?.fitBounds(bounds, { padding, duration: 600 })}
      className="absolute left-2.5 top-2.5 z-10 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium shadow-sm hover:bg-border"
    >
      {t("resetMap")}
    </button>
  );
}
