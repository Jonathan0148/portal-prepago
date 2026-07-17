import { test, expect } from "@playwright/test";
import { fillLoginForm, TEST_CREDENTIALS } from "./helpers/auth";

test.describe("Login", () => {
  test("la pagina de login renderiza el formulario", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /portal prepago/i })).toBeVisible();
    await expect(page.getByLabel(/numero de documento/i)).toBeVisible();
    await expect(page.getByLabel(/numero de tarjeta/i)).toBeVisible();
  });

  test("muestra errores de validacion al enviar el formulario vacio", async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("button", { name: /ingresar/i }).click();
    await expect(page.getByText(/requerido/i).first()).toBeVisible();
  });

  test("rechaza un numero de tarjeta con formato invalido antes de llamar al BFF", async ({ page }) => {
    await page.goto("/login");
    await page.getByLabel(/tipo de documento/i).selectOption(TEST_CREDENTIALS.documentType);
    await page.getByLabel(/numero de documento/i).fill(TEST_CREDENTIALS.documentNumber);
    await page.getByLabel(/numero de tarjeta/i).fill("123");
    await page.getByLabel(/tratamiento de datos personales/i).check();
    await page.getByLabel(/terminos y condiciones/i).check();
    await page.getByRole("button", { name: /ingresar/i }).click();

    await expect(page.getByText(/error en formato de tarjeta/i)).toBeVisible();
  });

  test("un intento de login con formato valido responde de forma controlada (exito o error, nunca un crash)", async ({
    page,
  }) => {
    await fillLoginForm(page);
    await page.getByRole("button", { name: /ingresar/i }).click();
    await page.waitForLoadState("networkidle");

    // Sin microservicios legacy reales disponibles en este entorno (ver KNOWN_LIMITATIONS.md),
    // el resultado esperado es un error controlado (503/504/500) mostrado con un mensaje seguro,
    // nunca un stack trace ni una pagina rota. Si el entorno tuviera microservicios reales,
    // terminaria en /dashboard.
    const onDashboard = page.url().includes("/dashboard");
    if (!onDashboard) {
      const errorAlert = page.getByTestId("api-error-alert");
      await expect(errorAlert).toBeVisible();
      const alertText = await errorAlert.innerText();
      expect(alertText).not.toMatch(/Exception|stack|java\.|at com\./i);
    } else {
      await expect(page).toHaveURL(/\/dashboard/);
    }
  });
});
