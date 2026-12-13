import messages from "../../messages/es.json";
import { SITE_URL } from "./constants";

/** Public JSON endpoints; descriptions live in messages/es.json under "Api". */
export const API_ENDPOINTS = [
  { id: "centrales", path: "/api/centrales" },
  { id: "potenciaInstalada", path: "/api/potencia-instalada" },
  { id: "generacion", path: "/api/generacion" },
  { id: "almacenamiento", path: "/api/almacenamiento" },
  { id: "provincias", path: "/api/provincias" },
] as const;

export type ApiEndpointId = (typeof API_ENDPOINTS)[number]["id"];

export const apiDescription = (id: ApiEndpointId): string => messages.Api[id];

export const apiUrl = (path: string): string => `${SITE_URL}${path}`;

/** Open JSON response: CORS enabled and cacheable, the data is static per deployment. */
export const jsonResponse = (data: unknown): Response =>
  Response.json(data, {
    headers: {
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
      "Access-Control-Allow-Origin": "*",
    },
  });
