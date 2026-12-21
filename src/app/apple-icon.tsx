import { ImageResponse } from "next/og";
import { LOGO, logoShapes } from "@/lib/logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  const half = LOGO.box / 2;
  return new ImageResponse(
    // biome-ignore lint/a11y/noSvgWithoutTitle: Satori would draw a <title> as visible text
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${LOGO.box} ${LOGO.box}`}
      width={180}
      height={180}
    >
      <rect width={LOGO.box} height={LOGO.box} fill={LOGO.colors.tile} />
      <g transform={`translate(${half} ${half})`}>
        {logoShapes().map(({ d, fill, transform }) => (
          <path key={`${transform ?? ""}${d}`} d={d} fill={fill} transform={transform} />
        ))}
      </g>
    </svg>,
    size,
  );
}
