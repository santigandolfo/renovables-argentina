import { ImageResponse } from "next/og";
import { LOGO, logoShapes } from "@/lib/logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    // biome-ignore lint/a11y/noSvgWithoutTitle: Satori would draw a <title> as visible text
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${LOGO.box} ${LOGO.box}`}
      width={180}
      height={180}
    >
      <rect width={LOGO.box} height={LOGO.box} fill="#f4fbf8" />
      <g transform="translate(6 6) scale(0.8125)">
        {logoShapes().map((shape) => (
          <path key={shape.d} d={shape.d} fill={shape.fill} />
        ))}
      </g>
    </svg>,
    size,
  );
}
