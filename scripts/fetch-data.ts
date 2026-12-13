/**
 * Downloads the open datasets published by the Argentine government, normalizes
 * them and writes validated JSON to src/data/generated. Run with `bun run data:fetch`.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import simplify from "@turf/simplify";
import truncate from "@turf/truncate";
import { parse } from "csv-parse/sync";
import type { z } from "zod";
import {
  capacityHistorySchema,
  generationYearSchema,
  metaSchema,
  officialGenerationSchema,
  plantSchema,
  projectSchema,
  provinceCollectionSchema,
  renewableMixSchema,
} from "../src/lib/data/schemas";
import {
  buildCapacityHistory,
  buildGenerationHistory,
  buildProvinceResolver,
  normalizePlants,
  normalizeProjects,
  parseOfficialGeneration,
  parseRenewableMix,
  type Row,
} from "./lib/normalize";

const OUT_DIR = join(import.meta.dirname, "..", "src", "data", "generated");

const CKAN = {
  gob: "https://datos.gob.ar/api/3/action/package_show",
  energia: "https://datos.energia.gob.ar/api/3/action/package_show",
};

const IGN_PROVINCES_WFS =
  "https://wms.ign.gob.ar/geoserver/ows?service=WFS&version=1.0.0&request=GetFeature&typeName=ign:provincia&outputFormat=application/json";

type CkanResource = { name: string; format: string; url: string };

const MAX_ATTEMPTS = 5;
const REQUEST_TIMEOUT_MS = 90_000;
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Government endpoints are flaky: retry network errors and 5xx/429 with exponential backoff. */
const fetchOk = async (url: string): Promise<Response> => {
  let lastError: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
      if (res.ok) return res;
      lastError = new Error(`GET ${url} -> ${res.status}`);
      if (res.status < 500 && res.status !== 429) break;
    } catch (err) {
      lastError = err;
    }
    if (attempt < MAX_ATTEMPTS) await sleep(2 ** attempt * 1000);
  }
  throw lastError;
};

const getJson = async <T>(url: string): Promise<T> => (await fetchOk(url)).json() as Promise<T>;

const getText = async (url: string): Promise<string> => (await fetchOk(url)).text();

const packageCache = new Map<string, Promise<{ result: { resources: CkanResource[] } }>>();

/** Finds a resource URL through the CKAN package API instead of hardcoding it. */
const resolveResource = async (
  api: string,
  packageId: string,
  name: string,
  format = "CSV",
): Promise<{ url: string; datasetUrl: string }> => {
  const key = `${api}?id=${packageId}`;
  const request = packageCache.get(key) ?? getJson<{ result: { resources: CkanResource[] } }>(key);
  packageCache.set(key, request);
  const pkg = await request;
  const resource = pkg.result.resources.find(
    (r) => r.name === name && r.format.toUpperCase() === format,
  );
  if (!resource) {
    throw new Error(`Resource "${name}" (${format}) not found in ${packageId}`);
  }
  return {
    url: resource.url,
    datasetUrl: api.replace("/api/3/action/package_show", `/dataset/${packageId}`),
  };
};

/** Some portals emit "\n\r" line endings, so all variants are normalized first. */
const parseCsv = (text: string, delimiter = ","): Row[] =>
  parse(text.replace(/\r\n|\n\r|\r/g, "\n"), {
    columns: true,
    bom: true,
    delimiter,
    skip_empty_lines: true,
    relax_column_count: true,
  }) as Row[];

const validate = <T>(schema: z.ZodType<T>, data: unknown, label: string): T => {
  const result = schema.safeParse(data);
  if (!result.success) {
    throw new Error(`Invalid ${label}: ${result.error.message}`);
  }
  return result.data;
};

/** Writes the file only when its content changed; returns whether it did. */
const write = async (file: string, data: unknown): Promise<boolean> => {
  const path = join(OUT_DIR, file);
  const next = `${JSON.stringify(data)}\n`;
  const previous = await readFile(path, "utf8").catch(() => null);
  if (previous === next) return false;
  await writeFile(path, next);
  console.log(`wrote ${file}`);
  return true;
};

const fetchProvinces = async () => {
  const raw = (await getJson(IGN_PROVINCES_WFS)) as GeoJSON.FeatureCollection;
  const features = raw.features.map((f) => {
    const props = f.properties as { in1: string; nam: string };
    const simple = simplify(f, { tolerance: 0.02, highQuality: false });
    const geometry = truncate(simple, { precision: 3 }).geometry;
    const name = props.nam.startsWith("Tierra del Fuego") ? "Tierra del Fuego" : props.nam;
    return {
      type: "Feature" as const,
      properties: { id: props.in1, name },
      geometry,
    };
  });
  return validate(provinceCollectionSchema, { type: "FeatureCollection", features }, "provinces");
};

const main = async () => {
  await mkdir(OUT_DIR, { recursive: true });

  console.log("Resolving datasets…");
  const [plantsRes, projectsRes, powerRes, genRes, officialGenRes, mixRes] = await Promise.all([
    resolveResource(
      CKAN.gob,
      "generacion-electrica-centrales-de-generacion",
      "Generación Eléctrica Centrales de Generación",
    ),
    resolveResource(
      CKAN.gob,
      "centrales-energia-renovables",
      "Centrales y Proyectos de centrales de energía renovable",
    ),
    resolveResource(CKAN.energia, "publicaciones-cammesa", "Potencia instalada"),
    resolveResource(CKAN.energia, "publicaciones-cammesa", "Generación histórica"),
    resolveResource(
      CKAN.gob,
      "actividad-energetica",
      "Generación anual de energía eléctrica por tipo de fuente",
    ),
    resolveResource(
      CKAN.gob,
      "actividad-energetica",
      "Participación de la generación de energía renovable por tipo de tecnología",
    ),
  ]);

  console.log("Downloading…");
  const [provinces, plantsCsv, projectsCsv, powerCsv, genCsv, officialCsv, mixCsv] =
    await Promise.all([
      fetchProvinces(),
      getText(plantsRes.url),
      getText(projectsRes.url),
      getText(powerRes.url),
      getText(genRes.url),
      getText(officialGenRes.url),
      getText(mixRes.url),
    ]);

  const resolveProvince = buildProvinceResolver(provinces.features.map((f) => f.properties));

  const plants = validate(
    plantSchema.array(),
    normalizePlants(parseCsv(plantsCsv), resolveProvince),
    "plants",
  );
  const projects = validate(
    projectSchema.array(),
    normalizeProjects(parseCsv(projectsCsv), resolveProvince),
    "projects",
  );
  const capacityHistory = validate(
    capacityHistorySchema,
    buildCapacityHistory(parseCsv(powerCsv)),
    "capacity history",
  );
  const generationHistory = validate(
    generationYearSchema.array(),
    buildGenerationHistory(parseCsv(genCsv)),
    "generation history",
  );
  const officialGeneration = validate(
    officialGenerationSchema.array(),
    parseOfficialGeneration(parseCsv(officialCsv, ";")),
    "official generation",
  );
  const renewableMix = validate(
    renewableMixSchema,
    parseRenewableMix(parseCsv(mixCsv, ";")),
    "renewable mix",
  );

  const unresolved = plants.filter((p) => p.province === null);
  if (unresolved.length > 3) {
    throw new Error(`Too many plants without province (${unresolved.length}): check the resolver`);
  }

  const previousMeta = await readFile(join(OUT_DIR, "meta.json"), "utf8")
    .then((text) => metaSchema.parse(JSON.parse(text)))
    .catch(() => null);

  const meta = validate(
    metaSchema,
    {
      generatedAt: previousMeta?.generatedAt ?? new Date().toISOString(),
      plantsWithoutPower: plants.filter((p) => p.mw === null).length,
      sources: [
        {
          id: "plants",
          name: "Generación eléctrica – Centrales de generación (Secretaría de Energía)",
          url: plantsRes.datasetUrl,
        },
        {
          id: "projects",
          name: "Proyectos y obras de centrales de energía renovables (Secretaría de Energía)",
          url: projectsRes.datasetUrl,
        },
        {
          id: "cammesa",
          name: "Datos de CAMMESA: potencia instalada y generación histórica",
          url: powerRes.datasetUrl,
        },
        {
          id: "ambiente",
          name: "Actividad energética (Secretaría de Ambiente)",
          url: officialGenRes.datasetUrl,
        },
        {
          id: "ign",
          name: "Límites provinciales (Instituto Geográfico Nacional)",
          url: "https://www.ign.gob.ar/NuestrasActividades/InformacionGeoespacial/CapasSIG",
        },
      ],
    },
    "meta",
  );

  const dataChanged = (
    await Promise.all([
      write("plants.json", plants),
      write("projects.json", projects),
      write("capacity-history.json", capacityHistory),
      write("generation-history.json", generationHistory),
      write("official-generation.json", officialGeneration),
      write("renewable-mix.json", renewableMix),
      write("provinces.json", provinces),
    ])
  ).some(Boolean);

  // The timestamp only moves when the data does, so unchanged runs leave no diff.
  await write("meta.json", dataChanged ? { ...meta, generatedAt: new Date().toISOString() } : meta);

  console.log(
    `Done: ${plants.length} plants, ${projects.length} projects, ${capacityHistory.length} monthly capacity points.`,
  );
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
