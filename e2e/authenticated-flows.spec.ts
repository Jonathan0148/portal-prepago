import { test, expect } from "@playwright/test";
import { attemptLogin } from "./helpers/auth";

/**
 * Estos flujos requieren una sesion realmente autenticada, lo cual depende de que el BFF pueda
 * autenticarse contra los microservicios legacy reales (fuera del alcance de este frontend y no
 * disponibles en este entorno de referencia). La prueba queda preparada: si el login no
 * concluye en /dashboard, cada spec se omite explicitamente en vez de fallar de forma confusa
 * (ver KNOWN_LIMITATIONS.md, "Pendiente de ambiente").
 */
test.describe.serial("Flujos que requieren sesion activa", () => {
  let authenticated = false;

  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage();
    authenticated = await attemptLogin(page);
    await page.close();
  });

  test("dashboard muestra el resumen de la tarjeta tras un login exitoso", async ({ page }) => {
    test.skip(!authenticated, "Requiere microservicios legacy reales operativos (no disponibles en este entorno).");
    const loggedIn = await attemptLogin(page);
    expect(loggedIn).toBe(true);
    await expect(page.getByRole("heading", { name: /resumen de mi tarjeta/i })).toBeVisible();
  });

  test("bloqueo de tarjeta: exige codigo OTP antes de confirmar", async ({ page }) => {
    test.skip(!authenticated, "Requiere microservicios legacy reales operativos (no disponibles en este entorno).");
    await attemptLogin(page);
    await page.goto("/block-card");
    await page.getByRole("button", { name: /bloqueo preventivo/i }).click();
    await expect(page.getByText(/validacion de codigo otp/i)).toBeVisible();
  });

  test("cambio de clave: exige codigo OTP antes de confirmar", async ({ page }) => {
    test.skip(!authenticated, "Requiere microservicios legacy reales operativos (no disponibles en este entorno).");
    await attemptLogin(page);
    await page.goto("/password-change");
    await page.getByLabel(/clave actual/i).fill("1111");
    await page.getByLabel(/^clave nueva/i).fill("2233");
    await page.getByLabel(/confirmar clave nueva/i).fill("2233");
    await page.getByRole("button", { name: /cambiar clave/i }).click();
    await expect(page.getByText(/validacion de codigo otp/i)).toBeVisible();
  });

  test("logout expira la sesion y redirige a login", async ({ page }) => {
    test.skip(!authenticated, "Requiere microservicios legacy reales operativos (no disponibles en este entorno).");
    await attemptLogin(page);
    await page.getByRole("button", { name: /cerrar sesion/i }).click();
    await expect(page).toHaveURL(/\/login/);
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
