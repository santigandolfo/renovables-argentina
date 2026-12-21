"use client";

import { Layer, Source } from "react-map-gl/maplibre";
import provincesJson from "@/data/generated/provinces.json";
import { useColorScheme } from "@/lib/use-color-scheme";

const provinces = provincesJson as GeoJSON.FeatureCollection;

/** Thin province boundaries (IGN) drawn over the basemap; add it before the data layers. */
export function ProvinceOutlines() {
  const scheme = useColorScheme();
  return (
    <Source id="province-outlines" type="geojson" data={provinces}>
      <Layer
        id="province-outlines"
        type="line"
        paint={{
          "line-color": scheme === "dark" ? "#d6d3d1" : "#57534e",
          "line-opacity": 0.5,
          "line-width": 1,
        }}
      />
    </Source>
  );
}
