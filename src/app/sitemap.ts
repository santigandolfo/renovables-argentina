import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";
import { meta } from "@/lib/data";

const PAGES = [
  { path: "", priority: 1 },
  { path: "/mapa", priority: 0.9 },
  { path: "/provincias", priority: 0.8 },
  { path: "/evolucion", priority: 0.8 },
  { path: "/almacenamiento", priority: 0.7 },
  { path: "/acerca", priority: 0.5 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(meta.generatedAt);
  return PAGES.map(({ path, priority }) => ({
    url: `${SITE_URL}${path}`,
    lastModified,
    changeFrequency: "monthly",
    priority,
  }));
}
