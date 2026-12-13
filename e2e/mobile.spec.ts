import { expect, test } from "@playwright/test";

const ROUTES = ["/", "/mapa", "/provincias", "/evolucion", "/almacenamiento", "/acerca"];

for (const route of ROUTES) {
  test(`no horizontal overflow on ${route}`, async ({ page }) => {
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("chart info tooltip opens on tap", async ({ page }) => {
  await page.goto("/evolucion");
  await page.getByRole("button", { name: "Más información" }).first().tap();
  await expect(page.getByText("Cierre de cada año según CAMMESA")).toBeVisible();
});

test("mobile menu opens and navigates", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menú" }).tap();
  await page.getByRole("link", { name: "Evolución" }).tap();
  await expect(page).toHaveURL(/\/evolucion$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("map filters open in a sheet and update the count", async ({ page }) => {
  await page.goto("/mapa");
  await page.getByRole("button", { name: "Filtros" }).tap();
  await page.getByRole("checkbox", { name: "Térmica" }).tap();
  await expect(page.getByRole("dialog").getByText(/centrales visibles/)).not.toContainText("522");
});
