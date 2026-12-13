"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./maplibre-setup";
import type { ExpressionSpecification, StyleSpecification } from "maplibre-gl";
import { useMemo } from "react";
import MapGL, { Layer, Source } from "react-map-gl/maplibre";
import type { ProvinceCollection } from "@/lib/data/schemas";
import { useColorScheme } from "@/lib/use-color-scheme";
import { ARGENTINA_BOUNDS, ARGENTINA_MAX_BOUNDS } from "./bounds";
import { MapResetButton } from "./map-reset-button";

const RAMP_LIGHT = ["#dcefe0", "#8fd19e", "#3aa564", "#14663a"];
const RAMP_DARK = ["#1f3a2b", "#2f6d49", "#4aa46f", "#9be3b4"];

export default function ProvincesMap({
  geojson,
  values,
  selectedId,
  onSelect,
  label,
}: {
  geojson: ProvinceCollection;
  /** Metric value by province id. */
  values: Record<string, number>;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  label: string;
}) {
  const scheme = useColorScheme();
  const ramp = scheme === "dark" ? RAMP_DARK : RAMP_LIGHT;
  const background = scheme === "dark" ? "#1a2024" : "#e8eef2";

  const data = useMemo(
    () => ({
      ...geojson,
      features: geojson.features.map((f) => ({
        ...f,
        properties: { ...f.properties, value: values[f.properties.id] ?? 0 },
      })),
    }),
    [geojson, values],
  );

  const max = Math.max(...Object.values(values), 0.0001);

  const fillColor: ExpressionSpecification = [
    "case",
    ["<=", ["get", "value"], 0],
    scheme === "dark" ? "#292524" : "#e7e5e4",
    [
      "interpolate",
      ["linear"],
      ["get", "value"],
      0,
      ramp[0],
      max * 0.33,
      ramp[1],
      max * 0.66,
      ramp[2],
      max,
      ramp[3],
    ],
  ];

  const mapStyle = useMemo<StyleSpecification>(
    () => ({
      version: 8,
      sources: {},
      layers: [{ id: "bg", type: "background", paint: { "background-color": background } }],
    }),
    [background],
  );

  return (
    <MapGL
      initialViewState={{ bounds: ARGENTINA_BOUNDS, fitBoundsOptions: { padding: 12 } }}
      maxBounds={ARGENTINA_MAX_BOUNDS}
      minZoom={2.5}
      maxZoom={12}
      mapStyle={mapStyle}
      interactiveLayerIds={["provinces-fill"]}
      cursor="pointer"
      dragRotate={false}
      attributionControl={false}
      aria-label={label}
      onClick={(e) => {
        const id = e.features?.[0]?.properties?.id;
        onSelect(typeof id === "string" ? id : null);
      }}
    >
      <MapResetButton bounds={ARGENTINA_BOUNDS} padding={12} />
      <Source id="provinces" type="geojson" data={data}>
        <Layer id="provinces-fill" type="fill" paint={{ "fill-color": fillColor }} />
        <Layer
          id="provinces-line"
          type="line"
          paint={{ "line-color": scheme === "dark" ? "#0c0a09" : "#ffffff", "line-width": 1 }}
        />
        <Layer
          id="provinces-selected"
          type="line"
          filter={["==", ["get", "id"], selectedId ?? ""]}
          paint={{ "line-color": scheme === "dark" ? "#ffffff" : "#1c1917", "line-width": 2.5 }}
        />
      </Source>
    </MapGL>
  );
}
