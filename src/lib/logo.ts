/**
 * Brand mark (64x64 box, shapes centered on the origin): a wind turbine whose tower is a
 * lightning bolt. Shared by the header, social image and app icons; `src/app/icon.svg` repeats it
 * as a static file and a test keeps the two in sync.
 */

export type LogoPalette = { tile: string; rotor: string; bolt: string };
export type LogoShape = { d: string; fill: string; transform?: string };

const HUB_Y = -10;
/** One blade pointing up from the hub; the rotor repeats it every 120 degrees. */
const BLADE = "M-3.6 -3L-1.1 -20.5Q0 -22 1.2 -20.6C3.8 -14 6 -8 3.6 -3Z";
const BOLT = "M-5.5 -6H8.5L3.5 6H13L-8.5 30L-3 13.5H-12Z";
const HUB = `M-4.5 ${HUB_Y}a4.5 4.5 0 1 0 9 0a4.5 4.5 0 1 0 -9 0Z`;

export const LOGO = {
  box: 64,
  radius: 14,
  colors: { tile: "#15803d", rotor: "#ffffff", bolt: "#fbbf24" },
  /** White tile with green blades, for green backgrounds such as the social image. */
  invertedColors: { tile: "#ffffff", rotor: "#15803d", bolt: "#fbbf24" },
} as const;

/** The mark's shapes in paint order. */
export function logoShapes(palette: LogoPalette = LOGO.colors): LogoShape[] {
  return [
    ...[0, 120, 240].map((angle) => ({
      d: BLADE,
      fill: palette.rotor,
      transform: `translate(0 ${HUB_Y}) rotate(${angle})`,
    })),
    { d: BOLT, fill: palette.bolt },
    { d: HUB, fill: palette.bolt },
  ];
}

/** Static SVG markup of the mark, as served by `src/app/icon.svg`. */
export function logoSvg(title: string): string {
  const { box, radius, colors } = LOGO;
  const paths = logoShapes()
    .map(
      ({ d, fill, transform }) =>
        `<path d="${d}" fill="${fill}"${transform ? ` transform="${transform}"` : ""}/>`,
    )
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${box} ${box}"><title>${title}</title><rect width="${box}" height="${box}" rx="${radius}" fill="${colors.tile}"/><g transform="translate(${box / 2} ${box / 2})">${paths}</g></svg>`;
}
