import { ImageResponse } from "next/og";
import { LOGO, LOGO_COLORS, logoShapes } from "@/lib/logo";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/** Full-bleed tile: iOS applies its own corner mask. */
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: LOGO_COLORS.tile }}>
      {/* biome-ignore lint/a11y/noSvgWithoutTitle: Satori would draw a <title> as visible text */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox={`0 0 ${LOGO.box} ${LOGO.box}`}
        width={180}
        height={180}
      >
        {logoShapes("inverted").map((shape) => (
          <path key={shape.d} d={shape.d} fill={shape.fill} />
        ))}
      </svg>
    </div>,
    size,
  );
}
