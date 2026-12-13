import { describe, expect, it } from "vitest";
import {
  buildCapacityHistory,
  buildProvinceResolver,
  normalizePlants,
  normalizeProjects,
  parseRenewableMix,
  toNumber,
} from "../scripts/lib/normalize";

const provinces = [
  { id: "02", name: "Ciudad Autónoma de Buenos Aires" },
  { id: "06", name: "Buenos Aires" },
  { id: "14", name: "Córdoba" },
  { id: "94", name: "Tierra del Fuego" },
];
const resolve = buildProvinceResolver(provinces);

describe("buildProvinceResolver", () => {
  it("ignores accents and case", () => {
    expect(resolve("CORDOBA")).toBe("14");
  });

  it("resolves the truncated CABA label used by the Energy dataset", () => {
    expect(resolve("CIUDAD AUTONOMA DE BUENOS")).toBe("02");
  });

  it("does not confuse Buenos Aires province with the city", () => {
    expect(resolve("BUENOS AIRES")).toBe("06");
  });

  it("returns null for unknown or missing names", () => {
    expect(resolve("ATLANTIS")).toBeNull();
    expect(resolve(undefined)).toBeNull();
  });
});

describe("toNumber", () => {
  it("treats empty strings as missing", () => {
    expect(toNumber("")).toBeNull();
    expect(toNumber(undefined)).toBeNull();
    expect(toNumber("12.5")).toBe(12.5);
  });
});

describe("normalizePlants", () => {
  const row = {
    nombre: "EL TUNAL",
    tecnologia_etiqueta: "Hidroeléctrica (Menor a 50 Mw)",
    potencia_instalada_mw: "10.52",
    provincia: "SALTA",
    sistema: "Interconectado MEM",
    nombre_agente: "AES JURAMENTO",
    geojson: '{"type":"Point","coordinates":[-64.47,-25.22]}',
  };

  it("maps technology, power and coordinates", () => {
    const [plant] = normalizePlants([row], () => "66");
    expect(plant).toMatchObject({
      tech: "hydro_small",
      mw: 10.52,
      province: "66",
      lon: -64.47,
      lat: -25.22,
      system: "mem",
    });
  });

  it("keeps plants without reported power as null", () => {
    const [plant] = normalizePlants([{ ...row, potencia_instalada_mw: "" }], () => null);
    expect(plant.mw).toBeNull();
  });

  it("drops rows with an unknown technology", () => {
    expect(normalizePlants([{ ...row, tecnologia_etiqueta: "???" }], () => null)).toEqual([]);
  });
});

describe("normalizeProjects", () => {
  it("maps statuses and groups storage variants under their technology", () => {
    const rows = [
      {
        id: "1",
        proyecto: "A",
        provincia: "X",
        tecnologia: "SOLAR CON ALMACENAMIENTO",
        estado: "En Construcción",
        potencia_mw: "5",
      },
      { id: "2", proyecto: "B", provincia: "X", tecnologia: "BRS", estado: "", potencia_mw: "" },
    ];
    const [a, b] = normalizeProjects(rows, () => null);
    expect(a).toMatchObject({ tech: "solar", status: "under_construction", mw: 5 });
    expect(b).toMatchObject({ tech: "biogas", status: "unknown", mw: null });
  });
});

describe("buildCapacityHistory", () => {
  it("sums power by period and technology, sorted by period", () => {
    const rows = [
      { indice_tiempo: "2016-02", tecnologia: "Eólica", potencia_instalada_mw: "10" },
      { indice_tiempo: "2016-01", tecnologia: "Eólica", potencia_instalada_mw: "5" },
      { indice_tiempo: "2016-01", tecnologia: "Eólica", potencia_instalada_mw: "7" },
      { indice_tiempo: "2016-01", tecnologia: "Motor Diesel", potencia_instalada_mw: "3" },
    ];
    const history = buildCapacityHistory(rows);
    expect(history.map((h) => h.period)).toEqual(["2016-01", "2016-02"]);
    expect(history[0].byTech.wind).toBe(12);
    expect(history[0].byTech.thermal).toBe(3);
  });
});

describe("buildCapacityHistory duplicated loads", () => {
  it("keeps only the latest lote of a month that was loaded twice", () => {
    const row = (lote: string, mw: string) => ({
      indice_tiempo: "2019-07",
      tecnologia: "Solar",
      potencia_instalada_mw: mw,
      lote_id_log: lote,
    });
    const [point] = buildCapacityHistory([row("10", "40"), row("11", "40")]);
    expect(point.byTech.solar).toBe(40);
  });
});

describe("parseRenewableMix", () => {
  it("reads the per-year columns", () => {
    const mix = parseRenewableMix([
      { tecnología: "Solar", unidad: "Porcentaje", año_2024: "17.2", año_2025: "19.1" },
      { tecnología: "Eólica", unidad: "Porcentaje", año_2024: "70", año_2025: "69" },
    ]);
    expect(mix.years).toEqual([2024, 2025]);
    expect(mix.shares.solar).toEqual([17.2, 19.1]);
  });
});
