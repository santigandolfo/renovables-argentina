import { getTranslations } from "next-intl/server";
import { API_ENDPOINTS, apiDescription, apiUrl } from "@/lib/api";
import { REPO_URL, SITE_URL } from "@/lib/constants";
import { meta } from "@/lib/data";

const PAGES = [
  { path: "/", key: "home" },
  { path: "/mapa", key: "map" },
  { path: "/provincias", key: "provinces" },
  { path: "/evolucion", key: "evolution" },
  { path: "/almacenamiento", key: "storage" },
  { path: "/acerca", key: "about" },
] as const;

/** Plain-text guide for LLM agents (https://llmstxt.org). */
export async function GET() {
  const t = await getTranslations("Metadata");
  const tn = await getTranslations("Nav");
  const tl = await getTranslations("Llms");

  const body = [
    `# ${t("title")}`,
    "",
    `> ${t("description")}`,
    "",
    `## ${tl("pages")}`,
    ...PAGES.map((p) => `- [${tn(p.key)}](${SITE_URL}${p.path})`),
    "",
    `## ${tl("data")}`,
    ...API_ENDPOINTS.map((e) => `- [${e.path}](${apiUrl(e.path)}): ${apiDescription(e.id)}`),
    `- [/api](${apiUrl("/api")}): ${tl("index")}`,
    "",
    `## ${tl("notes")}`,
    tl("note1"),
    tl("note2"),
    tl("note3"),
    "",
    `## ${tl("sources")}`,
    ...meta.sources.map((s) => `- [${s.name}](${s.url})`),
    "",
    `## ${tl("code")}`,
    `- [GitHub](${REPO_URL}): ${tl("codeText")}`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
