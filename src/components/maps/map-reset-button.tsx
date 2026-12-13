"use client";

import { useTranslations } from "next-intl";
import { useMap } from "react-map-gl/maplibre";
import type { MapView } from "./bounds";

/** Returns the surrounding map to its initial view. Must render inside a map. */
export function MapResetButton({ view }: { view: MapView }) {
  const t = useTranslations("Common");
  const { current: map } = useMap();

  const reset = () => {
    if (!map) return;
    if ("bounds" in view) {
      map.fitBounds(view.bounds, { padding: view.padding, duration: 600 });
    } else {
      map.flyTo({ center: view.center, zoom: view.zoom, duration: 600 });
    }
  };

  return (
    <button
      type="button"
      onClick={reset}
      className="absolute left-2.5 top-2.5 z-10 rounded-md border border-border bg-surface px-2.5 py-1.5 text-xs font-medium shadow-sm hover:bg-border"
    >
      {t("resetMap")}
    </button>
  );
}
