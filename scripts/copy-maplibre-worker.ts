/**
 * MapLibre 6 resolves its worker from import.meta.url, which bundlers rewrite to a chunk URL.
 * The worker is instead served as a static file and passed to `setWorkerUrl`.
 */
import { copyFile, mkdir } from "node:fs/promises";
import { join } from "node:path";

const root = join(import.meta.dirname, "..");

await mkdir(join(root, "public"), { recursive: true });
await copyFile(
  join(root, "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs"),
  join(root, "public/maplibre-gl-worker.mjs"),
);
