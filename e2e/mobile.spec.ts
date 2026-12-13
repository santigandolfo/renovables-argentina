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
