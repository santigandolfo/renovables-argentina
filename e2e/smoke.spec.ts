import { expect, test } from "@playwright/test";

test("home shows KPIs and navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("renovable");
  await expect(page.getByText("Potencia renovable instalada")).toBeVisible();
  await expect(page.getByRole("navigation", { name: "Navegación principal" })).toBeVisible();
});

test("map page renders a WebGL canvas", async ({ page }) => {
  await page.goto("/mapa");
  await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible({ timeout: 20_000 });
});

test("provinces page lists the ranking and selects a province", async ({ page }) => {
  await page.goto("/provincias");
  const first = page.getByRole("button", { name: /Chubut/ }).first();
  await first.click();
  await expect(page.getByText("Por tecnología")).toBeVisible();
});

test("evolution page renders charts on the client", async ({ page }) => {
  await page.goto("/evolucion");
  await expect(page.locator(".recharts-wrapper").first()).toBeVisible({ timeout: 15_000 });
});

test("open data endpoint returns plants", async ({ request }) => {
  const res = await request.get("/api/centrales");
  expect(res.ok()).toBe(true);
  const body = await res.json();
  expect(body.length).toBeGreaterThan(100);
});

test("unknown routes show the localized 404", async ({ page }) => {
  const res = await page.goto("/no-existe");
  expect(res?.status()).toBe(404);
  await expect(page.getByText("Página no encontrada")).toBeVisible();
});

test("storage page shows BESS figures, a map and the project table", async ({ page }) => {
  await page.goto("/almacenamiento");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Almacenamiento");
  await expect(page.getByRole("table")).toContainText("BESS Nuevo Puerto");
  await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible({ timeout: 20_000 });
});

test("map has a recenter button", async ({ page }) => {
  await page.goto("/mapa");
  await expect(page.locator("canvas.maplibregl-canvas")).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole("button", { name: "Recentrar mapa" })).toBeVisible();
});

test("chart info tooltip opens on hover", async ({ page }) => {
  await page.goto("/evolucion");
  await page.getByRole("button", { name: "Más información" }).first().hover();
  await expect(page.getByText("Cierre de cada año según CAMMESA")).toBeVisible();
});

test("province metric select changes the ranking", async ({ page }) => {
  await page.goto("/provincias");
  const metric = page.getByRole("combobox", { name: "Indicador" });
  await metric.click();
  await page.getByRole("option", { name: "Participación renovable (%)" }).click();
  await expect(metric).toContainText("Participación renovable");
});

test("province selection is shareable through the URL", async ({ page }) => {
  await page.goto("/provincias?provincia=26");
  await expect(page.getByRole("button", { name: /Chubut/ }).first()).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page
    .getByRole("button", { name: /Santa Cruz/ })
    .first()
    .click();
  await expect(page).toHaveURL(/provincia=(?!26)\d+/);
});

test("chart data can be downloaded as CSV", async ({ page }) => {
  await page.goto("/evolucion");
  await page.getByText("Ver datos").first().click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Descargar CSV" }).first().click();
  expect((await download).suggestedFilename()).toMatch(/\.csv$/);
});

test("definition selector changes the headline and persists across pages", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("8.341 MW")).toBeVisible();
  await page.getByRole("combobox", { name: "Qué se cuenta como renovable" }).click();
  await page.getByRole("option", { name: /Limpia/ }).click();
  await expect(page.getByText("Potencia limpia instalada")).toBeVisible();
  await expect(page.getByText("8.341 MW")).toHaveCount(0);
  await page.getByRole("link", { name: "Evolución", exact: true }).first().click();
  await expect(
    page.getByRole("heading", { name: /Potencia limpia instalada por año/ }),
  ).toBeVisible();
  await expect(page).toHaveURL(/definicion=limpia/);
});
