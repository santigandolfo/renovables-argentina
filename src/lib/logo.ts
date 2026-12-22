/** One filled path of the brand mark, in the 64x64 box. */
export interface LogoShape {
  d: string;
  fill: string;
}

/** Brand palette: a night-blue tile and one color per region band (solar, biomass, wind hues). */
export const LOGO_COLORS = {
  tile: "#0e2a47",
  sun: "#ffb020",
  pampa: "#3ddc97",
  wind: "#38bdf8",
} as const;

export const LOGO = { box: 64 } as const;

const TILE =
  "M14 0H50A14 14 0 0 1 64 14V50A14 14 0 0 1 50 64H14A14 14 0 0 1 0 50V14A14 14 0 0 1 14 0Z";
// Band edges sit at y=20 and y=36 so they land on whole pixels at 16px.
const NORTH = "M25.5 7H35.5L42.5 13L52.5 10.5L50.5 17L49 20H20L21.5 15Z";
const CENTER = "M49 20L45.5 27L49.5 31L47.5 35L43.5 36H17L18.5 25L20 20Z";
const SOUTH = "M43.5 36L39.5 37L37.5 42L32.5 47L31.5 51L25.5 58H18.5L15.5 54L16.5 39L17 36Z";

/**
 * Brand mark geometry: Argentina as a stacked bar of its resources, north to south: sun, pampas, wind.
 * `default` sits on its own night-blue tile; `inverted` drops the tile, for the night-blue social image.
 * `src/app/icon.svg` is generated from `logoSvg()` and a test keeps them identical.
 */
export const logoShapes = (variant: "default" | "inverted" = "default"): LogoShape[] => [
  ...(variant === "default" ? [{ d: TILE, fill: LOGO_COLORS.tile }] : []),
  { d: NORTH, fill: LOGO_COLORS.sun },
  { d: CENTER, fill: LOGO_COLORS.pampa },
  { d: SOUTH, fill: LOGO_COLORS.wind },
];

/** The mark as a standalone SVG document (used for src/app/icon.svg). */
export const logoSvg = (title: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.box} ${LOGO.box}"><title>${title}</title>${logoShapes()
    .map((s) => `<path d="${s.d}" fill="${s.fill}"/>`)
    .join("")}</svg>\n`;
