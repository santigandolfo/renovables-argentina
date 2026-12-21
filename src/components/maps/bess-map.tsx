"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./maplibre-setup";
import type { ExpressionSpecification } from "maplibre-gl";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import MapGL, { Layer, NavigationControl, Popup, Source } from "react-map-gl/maplibre";
import type { BessProject } from "@/lib/data/schemas";
import { useColorScheme } from "@/lib/use-color-scheme";
import { BASEMAP_STYLE } from "./basemap";
import { BESS_STATUS_COLOR, STATUS_RANK } from "./bess-status";
import { AMBA_VIEW } from "./bounds";
import { MapResetButton } from "./map-reset-button";
import { ProvinceOutlines } from "./province-outlines";

const circleColor: ExpressionSpecification = [
  "match",
  ["get", "status"],
  "operating",
  BESS_STATUS_COLOR.operating,
  "imminent",
  BESS_STATUS_COLOR.imminent,
  BESS_STATUS_COLOR.planned,
];

const radius: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["sqrt", ["get", "mw"]],
  4,
  7,
  12,
  20,
];

export type MappedBess = BessProject & { lat: number; lon: number };

export default function BessMap({ projects }: { projects: MappedBess[] }) {
  const t = useTranslations("Storage");
  const format = useFormatter();
  const scheme = useColorScheme();
  const [selected, setSelected] = useState<MappedBess | null>(null);

  const data = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: projects.map((p) => ({
        type: "Feature",
        geometry: { type: "Point", coordinates: [p.lon, p.lat] },
        properties: { id: p.id, mw: p.mw, status: p.status, rank: STATUS_RANK[p.status] },
      })),
    }),
    [projects],
  );

  return (
    <MapGL
      initialViewState={{
        bounds: AMBA_VIEW.bounds,
        fitBoundsOptions: { padding: AMBA_VIEW.padding },
      }}
      mapStyle={BASEMAP_STYLE[scheme]}
      interactiveLayerIds={["bess"]}
      cursor="pointer"
      attributionControl={{ compact: true }}
      aria-label={t("mapLabel")}
      onClick={(e) => {
        const id = e.features?.[0]?.properties?.id;
        setSelected(projects.find((p) => p.id === id) ?? null);
      }}
    >
      <NavigationControl position="top-right" showCompass={false} />
      <MapResetButton view={AMBA_VIEW} />
      <ProvinceOutlines />
      <Source id="bess" type="geojson" data={data}>
        <Layer
          id="bess"
          type="circle"
          layout={{ "circle-sort-key": ["get", "rank"] }}
          paint={{
            "circle-color": circleColor,
            "circle-radius": radius,
            "circle-opacity": 0.85,
            "circle-stroke-color": scheme === "dark" ? "#0c0a09" : "#ffffff",
            "circle-stroke-width": 1.5,
          }}
        />
      </Source>
      {selected ? (
        <Popup
          longitude={selected.lon}
          latitude={selected.lat}
          anchor="bottom"
          closeOnClick={false}
          onClose={() => setSelected(null)}
          maxWidth="260px"
        >
          <div className="space-y-1 text-sm">
            <p className="font-semibold">{selected.name}</p>
            <p className="text-muted-foreground">{selected.company}</p>
            <p>{t(`status_${selected.status}`)}</p>
            <p>
              {format.number(selected.mw)} MW
              {selected.mwh ? ` · ${format.number(selected.mwh)} MWh` : ""}
            </p>
            <p className="text-muted-foreground">{t("approximate")}</p>
          </div>
        </Popup>
      ) : null}
    </MapGL>
  );
}
