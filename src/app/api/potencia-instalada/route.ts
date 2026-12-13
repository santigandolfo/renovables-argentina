import { jsonResponse } from "@/lib/api";
import { officialCapacity } from "@/lib/data";

export function GET() {
  return jsonResponse({ unit: "MW", ...officialCapacity });
}
