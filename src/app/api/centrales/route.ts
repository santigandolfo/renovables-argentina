import { jsonResponse } from "@/lib/api";
import { plants } from "@/lib/data";

export function GET() {
  return jsonResponse(plants);
}
