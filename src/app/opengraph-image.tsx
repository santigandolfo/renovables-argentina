import { ImageResponse } from "next/og";
import { LOGO, logoShapes } from "@/lib/logo";

export const alt = "Renovables Argentina";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: 80,
        background: "linear-gradient(135deg, #14532d 0%, #15803d 60%, #16a34a 100%)",
        color: "#ffffff",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", fontSize: 40, opacity: 0.85 }}>
        {/* biome-ignore lint/a11y/noSvgWithoutTitle: Satori would draw a title as visible text */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${LOGO.box} ${LOGO.box}`}
          width={72}
          height={72}
          style={{ marginRight: 20 }}
        >
          <rect
            width={LOGO.box}
            height={LOGO.box}
            rx={LOGO.radius}
            fill={LOGO.invertedColors.tile}
          />
          <g transform={`translate(${LOGO.box / 2} ${LOGO.box / 2})`}>
            {logoShapes(LOGO.invertedColors).map(({ d, fill, transform }) => (
              <path key={`${transform ?? ""}${d}`} d={d} fill={fill} transform={transform} />
            ))}
          </g>
        </svg>
        Datos abiertos
      </div>
      <div style={{ display: "flex", fontSize: 92, fontWeight: 700, marginTop: 16 }}>
        Renovables Argentina
      </div>
      <div style={{ display: "flex", fontSize: 38, marginTop: 28, maxWidth: 900, opacity: 0.9 }}>
        Capacidad eléctrica instalada, mapas, comparativas por provincia y evolución histórica.
      </div>
    </div>,
    size,
  );
}
