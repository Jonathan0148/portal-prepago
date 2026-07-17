import { test, expect } from "@playwright/test";

/**
 * No dependen del BFF estar operativo contra microservicios reales: el middleware redirige por
 * ausencia de cookie sin necesidad de consultar el BFF (seccion 16 del prompt de Fase 3.2).
 */
test.describe("Proteccion de rutas sin sesion", () => {
  test("acceder a /dashboard sin sesion redirige a /login", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });

  test("acceder a /block-card sin sesion redirige a /login", async ({ page }) => {
    await page.goto("/block-card");
    await expect(page).toHaveURL(/\/login/);
  });

  test("acceder a /password-change sin sesion redirige a /login", async ({ page }) => {
    await page.goto("/password-change");
    await expect(page).toHaveURL(/\/login/);
  });

  test("acceder a /email-change sin sesion redirige a /login", async ({ page }) => {
    await page.goto("/email-change");
    await expect(page).toHaveURL(/\/login/);
  });

  test("una cookie de sesion invalida tambien redirige a /login (chequeo autoritativo contra el BFF)", async ({
    page,
    context,
  }) => {
    await context.addCookies([
      {
        name: "PORTAL_PREPAGO_SESSION",
        value: "token-invalido-o-manipulado",
        domain: "localhost",
        path: "/",
      },
    ]);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
