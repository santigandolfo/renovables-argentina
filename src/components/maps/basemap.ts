export const BASEMAP_ORIGIN = "https://basemaps.cartocdn.com";

/** OpenStreetMap-based vector basemap (CARTO) shared by every map; follows the color scheme. */
export const BASEMAP_STYLE = {
  light: `${BASEMAP_ORIGIN}/gl/positron-gl-style/style.json`,
  dark: `${BASEMAP_ORIGIN}/gl/dark-matter-gl-style/style.json`,
} as const;
