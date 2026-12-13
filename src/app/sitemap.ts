import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/constants";

const PATHS = ["", "/mapa", "/provincias", "/evolucion", "/almacenamiento", "/acerca"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({ url: `${SITE_URL}${path}` }));
}
