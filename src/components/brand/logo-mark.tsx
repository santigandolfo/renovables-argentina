import { LOGO, logoShapes } from "@/lib/logo";

/** The brand mark as inline SVG; decorative unless `title` is given. */
export function LogoMark({ size = 28, title }: { size?: number; title?: string }) {
  const half = LOGO.box / 2;
  return (
    // biome-ignore lint/a11y/noSvgWithoutTitle: decorative next to the site name unless a title is given
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${LOGO.box} ${LOGO.box}`}
      width={size}
      height={size}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title ? <title>{title}</title> : null}
      <rect width={LOGO.box} height={LOGO.box} rx={LOGO.radius} fill={LOGO.colors.tile} />
      <g transform={`translate(${half} ${half})`}>
        {logoShapes().map(({ d, fill, transform }) => (
          <path key={`${transform ?? ""}${d}`} d={d} fill={fill} transform={transform} />
        ))}
      </g>
    </svg>
  );
}
