import { jsonResponse } from "@/lib/api";
import { plants, provinces } from "@/lib/data";
import { statsByProvince } from "@/lib/data/aggregate";

export function GET() {
  return jsonResponse({ unit: "MW", provinces: statsByProvince(plants, provinces) });
}
