import { ImageResponse } from "next/og";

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
      <div style={{ display: "flex", fontSize: 40, opacity: 0.85 }}>⚡ Datos abiertos</div>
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
