import { expect, test } from "@playwright/test";

const PAGES = ["/", "/mapa", "/provincias", "/evolucion", "/almacenamiento", "/acerca"];
const API = [
  "/api/centrales",
  "/api/potencia-instalada",
  "/api/generacion",
  "/api/almacenamiento",
  "/api/provincias",
];

for (const route of PAGES) {
  test(`${route} has canonical, description, social image and one h1`, async ({ page }) => {
    await page.goto(route);
    const canonical = route === "/" ? /^https:\/\/[^/]+$/ : new RegExp(`${route}$`);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", canonical);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.{40,}/);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
  });
}

test("home exposes WebSite and Dataset structured data", async ({ page }) => {
  await page.goto("/");
  const raw = await page.locator('script[type="application/ld+json"]').first().innerText();
  const graph = JSON.parse(raw)["@graph"] as { "@type": string }[];
  expect(graph.map((n) => n["@type"])).toEqual(["WebSite", "Dataset"]);
});

for (const path of API) {
  test(`${path} serves open JSON with CORS`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.ok()).toBe(true);
    expect(res.headers()["access-control-allow-origin"]).toBe("*");
    expect(res.headers()["content-type"]).toContain("application/json");
  });
}

test("API index and llms.txt list every endpoint", async ({ request }) => {
  const index = await (await request.get("/api")).json();
  expect(index.endpoints).toHaveLength(API.length);
  const llms = await (await request.get("/llms.txt")).text();
  for (const path of API) expect(llms).toContain(path);
});

test("robots and sitemap point to each other", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap:");
  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const route of PAGES.slice(1)) expect(sitemap).toContain(route);
});

test("chart data is also available as a table", async ({ page }) => {
  await page.goto("/evolucion");
  await expect(page.getByText("Ver datos").first()).toBeAttached();
  await expect(page.locator("details table").first()).toBeAttached();
});
