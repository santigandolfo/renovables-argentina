import { API_ENDPOINTS, apiDescription, apiUrl, jsonResponse } from "@/lib/api";
import { SITE_URL } from "@/lib/constants";
import { meta } from "@/lib/data";

/** Index of the open data endpoints. */
export function GET() {
  return jsonResponse({
    name: "Renovables Argentina",
    url: SITE_URL,
    dataUpdatedAt: meta.generatedAt,
    endpoints: API_ENDPOINTS.map((e) => ({
      url: apiUrl(e.path),
      description: apiDescription(e.id),
    })),
    sources: meta.sources,
  });
}
