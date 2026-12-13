import type { StyleSpecification } from "maplibre-gl";

/** Background-only style: the map shows just the Argentine provinces drawn on top of it. */
export const argentinaStyle = (scheme: "light" | "dark"): StyleSpecification => ({
  version: 8,
  sources: {},
  layers: [
    {
      id: "bg",
      type: "background",
      paint: { "background-color": scheme === "dark" ? "#1a2024" : "#e8eef2" },
    },
  ],
});
