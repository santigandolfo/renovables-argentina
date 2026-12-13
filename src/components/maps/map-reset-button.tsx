"use client";

import { useTranslations } from "next-intl";
import { useMap } from "react-map-gl/maplibre";
import { Button } from "@/components/ui/button";
import type { MapView } from "./bounds";

/** Returns the surrounding map to its initial view. Must render inside a map. */
export function MapResetButton({ view }: { view: MapView }) {
  const t = useTranslations("Common");
  const { current: map } = useMap();

  const reset = () => {
    if (!map) return;
    map.fitBounds(view.bounds, { padding: view.padding, duration: 600 });
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={reset}
      className="absolute left-2.5 top-2.5 z-10 bg-card text-xs shadow-sm"
    >
      {t("resetMap")}
    </Button>
  );
}
