"use client";

import { preconnect } from "react-dom";
import { BASEMAP_ORIGIN } from "./basemap";

/** Opens the basemap connection early; renders nothing. */
export function BasemapPreconnect() {
  preconnect(BASEMAP_ORIGIN, { crossOrigin: "anonymous" });
  return null;
}
