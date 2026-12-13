import { jsonResponse } from "@/lib/api";
import { curatedGeneration, generationHistory, officialGeneration, renewableMix } from "@/lib/data";

export function GET() {
  return jsonResponse({
    unit: "GWh",
    byTechnology: {
      openData2012to2019: generationHistory,
      curatedFrom2020: curatedGeneration,
    },
    byGroup: officialGeneration,
    renewableMix,
  });
}
