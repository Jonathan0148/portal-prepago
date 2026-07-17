import type { Page } from "@playwright/test";

/**
 * Datos de prueba NO reales (numero de tarjeta y documento inventados, formato valido). El login
 * real depende de que el BFF pueda autenticarse contra los microservicios legacy, fuera del
 * alcance de este frontend (ver KNOWN_LIMITATIONS.md).
 */
export const TEST_CREDENTIALS = {
  documentType: "01",
  documentNumber: "123456789",
  cardNumber: "4111111111111111",
};

export async function fillLoginForm(page: Page) {
  await page.goto("/login");
  await page.getByLabel(/tipo de documento/i).selectOption(TEST_CREDENTIALS.documentType);
  await page.getByLabel(/numero de documento/i).fill(TEST_CREDENTIALS.documentNumber);
  await page.getByLabel(/numero de tarjeta/i).fill(TEST_CREDENTIALS.cardNumber);
  await page.getByLabel(/tratamiento de datos personales/i).check();
  await page.getByLabel(/terminos y condiciones/i).check();
}

/**
 * Intenta iniciar sesion contra un BFF real. Devuelve true solo si termino en /dashboard (login
 * exitoso end-to-end contra los microservicios reales). En este entorno de referencia no hay
 * microservicios legacy disponibles, por lo que se espera que devuelva false; los specs que
 * dependen de una sesion activa deben usar test.skip() cuando esto ocurra (ver KNOWN_LIMITATIONS.md).
 */
export async function attemptLogin(page: Page): Promise<boolean> {
  await fillLoginForm(page);
  await page.getByRole("button", { name: /ingresar/i }).click();
  await page.waitForLoadState("networkidle");
  return page.url().includes("/dashboard");
}
