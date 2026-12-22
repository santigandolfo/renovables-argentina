import type { MetadataRoute } from "next";
import { getTranslations } from "next-intl/server";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const t = await getTranslations("Metadata");
  return {
    name: t("title"),
    short_name: t("shortTitle"),
    description: t("description"),
    start_url: "/",
    display: "standalone",
    lang: "es-AR",
    background_color: "#fafaf9",
    theme_color: "#0e2a47",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
  };
}
