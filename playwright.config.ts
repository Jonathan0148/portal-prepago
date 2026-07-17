import { defineConfig, devices } from "@playwright/test";

/**
 * Fase 3.2 (seccion 29 del prompt): las pruebas E2E cubren login, dashboard, bloqueo/cambio de
 * estado, cambio de PIN y logout. Los flujos que requieren un login exitoso dependen de que el
 * BFF pueda autenticar contra los microservicios legacy reales (fuera del alcance de este
 * frontend); cuando el entorno no lo permite, la prueba queda preparada y se documenta la
 * dependencia real (ver KNOWN_LIMITATIONS.md).
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: [["html", { open: "never" }], ["list"]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: process.env.E2E_SKIP_WEBSERVER
    ? undefined
    : {
        command: "npm run start",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
        timeout: 60_000,
      },
});
