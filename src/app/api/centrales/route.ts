import { plants } from "@/lib/data";

/** Open JSON endpoint with the normalized plants; prerendered at build time. */
export function GET() {
  return Response.json(plants, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
