import { jsonResponse } from "@/lib/api";
import { bess } from "@/lib/data";

export function GET() {
  return jsonResponse(bess);
}
