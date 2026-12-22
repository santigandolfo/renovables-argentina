import { ImageResponse } from "next/og";
import { LOGO, LOGO_COLORS, logoShapes } from "@/lib/logo";

export const alt = "Renovables Argentina";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const BANDS = [LOGO_COLORS.sun, LOGO_COLORS.pampa, LOGO_COLORS.wind];

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        position: "relative",
        width: "100%",
        height: "100%",
        padding: 80,
        background: `linear-gradient(135deg, #081a2e 0%, ${LOGO_COLORS.tile} 55%, #154069 100%)`,
        color: "#ffffff",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", fontSize: 40 }}>
        {/* biome-ignore lint/a11y/noSvgWithoutTitle: Satori would draw a <title> as visible text */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox={`0 0 ${LOGO.box} ${LOGO.box}`}
          width={72}
          height={72}
          style={{ marginRight: 20 }}
        >
          {logoShapes("inverted").map((shape) => (
            <path key={shape.d} d={shape.d} fill={shape.fill} />
          ))}
        </svg>
        <span style={{ color: LOGO_COLORS.pampa }}>Datos abiertos</span>
      </div>
      <div style={{ display: "flex", fontSize: 92, fontWeight: 700, marginTop: 16 }}>
        Renovables Argentina
      </div>
      <div style={{ display: "flex", fontSize: 38, marginTop: 28, maxWidth: 900, opacity: 0.85 }}>
        Capacidad eléctrica instalada, mapas, comparativas por provincia y evolución histórica.
      </div>
      <div
        style={{ display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 16 }}
      >
        {BANDS.map((color) => (
          <div key={color} style={{ display: "flex", flex: 1, background: color }} />
        ))}
      </div>
    </div>,
    size,
  );
}
