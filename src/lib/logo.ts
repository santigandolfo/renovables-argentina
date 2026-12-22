/** One filled path of the brand mark, in the 64x64 box. */
export interface LogoShape {
  d: string;
  fill: string;
}

export const LOGO = { box: 64 } as const;

/** Brand palette: sun amber and wind green; both hold on light and dark backgrounds. */
export const LOGO_COLORS = { sun: "#FFB000", wind: "#0FA37F" } as const;

/**
 * Brand mark geometry: a gust of wind curling around the sun. It has no tile, so it sits on any
 * background. `src/app/icon.svg` is generated from `logoSvg()` and a test keeps them identical.
 */
export const logoShapes = (): LogoShape[] => [
  { d: "M32 24a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z", fill: LOGO_COLORS.sun },
  {
    d: "M20 24A20 20 0 1 1 40 44A4 4 0 0 1 40 36A12 12 0 1 0 28 24A4 4 0 0 1 20 24Z",
    fill: LOGO_COLORS.wind,
  },
  { d: "M8 36H40A4 4 0 0 1 40 44H8A4 4 0 0 1 8 36Z", fill: LOGO_COLORS.wind },
  { d: "M20 48H44A4 4 0 0 1 44 56H20A4 4 0 0 1 20 48Z", fill: LOGO_COLORS.wind },
];

/** The mark as a standalone SVG document (used for src/app/icon.svg). */
export const logoSvg = (title: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${LOGO.box} ${LOGO.box}"><title>${title}</title>${logoShapes()
    .map((s) => `<path d="${s.d}" fill="${s.fill}"/>`)
    .join("")}</svg>\n`;
