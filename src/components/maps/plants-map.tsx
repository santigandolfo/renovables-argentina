"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./maplibre-setup";
import type { ExpressionSpecification } from "maplibre-gl";
import { useFormatter, useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import MapGL, { Layer, NavigationControl, Popup, Source } from "react-map-gl/maplibre";
import type { ProvinceCollection } from "@/lib/data/schemas";
import { TECH_COLOR, type TechKey } from "@/lib/technologies";
import { useColorScheme } from "@/lib/use-color-scheme";
import { argentinaStyle } from "./argentina-style";
import { ARGENTINA_VIEW } from "./bounds";
import { MapResetButton } from "./map-reset-button";
import type { MapPlant, MapProject } from "./types";

const colorExpression: ExpressionSpecification = [
  "match",
  ["get", "tech"],
  "wind",
  TECH_COLOR.wind,
  "solar",
  TECH_COLOR.solar,
  "hydro_small",
  TECH_COLOR.hydro_small,
  "biomass",
  TECH_COLOR.biomass,
  "biogas",
  TECH_COLOR.biogas,
  "hydro_large",
  TECH_COLOR.hydro_large,
  "nuclear",
  TECH_COLOR.nuclear,
  "thermal",
  TECH_COLOR.thermal,
  "#888888",
];

const radiusExpression: ExpressionSpecification = [
  "interpolate",
  ["linear"],
  ["sqrt", ["coalesce", ["get", "mw"], 0]],
  0,
  4,
  10,
  6,
  25,
  12,
  55,
  22,
];

type Selected = { kind: "plant"; item: MapPlant } | { kind: "project"; item: MapProject };

const toCollection = (
  kind: "plant" | "project",
  items: (MapPlant | MapProject)[],
): GeoJSON.FeatureCollection => ({
  type: "FeatureCollection",
  features: items.map((item) => ({
    type: "Feature",
    geometry: { type: "Point", coordinates: [item.lon, item.lat] },
    properties: { id: item.id, kind, tech: item.tech satisfies TechKey, mw: item.mw },
  })),
});

export default function PlantsMap({
  plants,
  projects,
  provinces,
}: {
  provinces: ProvinceCollection;
  plants: MapPlant[];
  projects: MapProject[];
}) {
  const t = useTranslations("Map");
  const tt = useTranslations("Tech");
  const tc = useTranslations("Common");
  const format = useFormatter();
  const scheme = useColorScheme();
  const mapStyle = useMemo(() => argentinaStyle(scheme), [scheme]);
  const [selected, setSelected] = useState<Selected | null>(null);

  const plantData = useMemo(() => toCollection("plant", plants), [plants]);
  const projectData = useMemo(() => toCollection("project", projects), [projects]);
  const plantsById = useMemo(() => new Map(plants.map((p) => [p.id, p])), [plants]);
  const projectsById = useMemo(() => new Map(projects.map((p) => [p.id, p])), [projects]);

  const mw = (v: number | null) =>
    v === null
      ? tc("notAvailable")
      : `${format.number(v, { maximumFractionDigits: 1 })} ${tc("mw")}`;

  return (
    <MapGL
      initialViewState={{
        bounds: ARGENTINA_VIEW.bounds,
        fitBoundsOptions: { padding: ARGENTINA_VIEW.padding },
      }}
      mapStyle={mapStyle}
      maxZoom={10}
      interactiveLayerIds={["plants", "projects"]}
      cursor="pointer"
      attributionControl={false}
      onClick={(e) => {
        const feature = e.features?.[0];
        if (!feature) return setSelected(null);
        const id = String(feature.properties?.id);
        if (feature.properties?.kind === "project") {
          const item = projectsById.get(id);
          setSelected(item ? { kind: "project", item } : null);
        } else {
          const item = plantsById.get(id);
          setSelected(item ? { kind: "plant", item } : null);
        }
      }}
      aria-label={t("mapLabel")}
    >
      <NavigationControl position="top-right" showCompass={false} />
      <MapResetButton view={ARGENTINA_VIEW} />
      <Source id="provinces" type="geojson" data={provinces}>
        <Layer
          id="provinces-fill"
          type="fill"
          paint={{ "fill-color": scheme === "dark" ? "#292524" : "#ffffff" }}
        />
        <Layer
          id="provinces-line"
          type="line"
          paint={{
            "line-color": scheme === "dark" ? "#57534e" : "#d6d3d1",
            "line-width": 1,
          }}
        />
      </Source>
      <Source id="plants" type="geojson" data={plantData}>
        <Layer
          id="plants"
          type="circle"
          paint={{
            "circle-color": colorExpression,
            "circle-radius": radiusExpression,
            "circle-opacity": 0.8,
            "circle-stroke-color": scheme === "dark" ? "#0c0a09" : "#ffffff",
            "circle-stroke-width": 1,
          }}
        />
      </Source>
      <Source id="projects" type="geojson" data={projectData}>
        <Layer
          id="projects"
          type="circle"
          paint={{
            "circle-color": "rgba(0,0,0,0)",
            "circle-radius": radiusExpression,
            "circle-stroke-color": colorExpression,
            "circle-stroke-width": 2,
          }}
        />
      </Source>
      {selected ? (
        <Popup
          longitude={selected.item.lon}
          latitude={selected.item.lat}
          anchor="bottom"
          closeOnClick={false}
          onClose={() => setSelected(null)}
          maxWidth="280px"
        >
          <div className="space-y-1 text-sm">
            <p className="font-semibold">{selected.item.name}</p>
            <p className="text-muted-foreground">
              {selected.kind === "plant" ? t("plant") : t("project")} · {tt(selected.item.tech)}
            </p>
            <p>
              {t("power")}: {mw(selected.item.mw)}
            </p>
            <p>
              {t("province")}: {selected.item.provinceName ?? t("noProvince")}
            </p>
            {selected.kind === "plant" && selected.item.operator ? (
              <p>
                {t("operator")}: {selected.item.operator}
              </p>
            ) : null}
            {selected.kind === "project" ? (
              <>
                <p>
                  {t("status")}: {t(`status_${selected.item.status}`)}
                </p>
                {selected.item.round ? (
                  <p>
                    {t("round")}: {selected.item.round}
                  </p>
                ) : null}
              </>
            ) : null}
          </div>
        </Popup>
      ) : null}
    </MapGL>
  );
}
