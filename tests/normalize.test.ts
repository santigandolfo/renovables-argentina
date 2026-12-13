import { describe, expect, it } from "vitest";
import {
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

  it("assigns Yacyretá, which the source leaves without province, to Corrientes", () => {
    const resolveCtes = buildProvinceResolver([{ id: "18", name: "Corrientes" }]);
    const [plant] = normalizePlants([{ ...row, nombre: "YACYRETA", provincia: "" }], resolveCtes);
    expect(plant.province).toBe("18");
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
