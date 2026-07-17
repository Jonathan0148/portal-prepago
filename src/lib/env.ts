import "server-only";

/**
 * Configuracion de servidor. Ninguna de estas variables debe usar el prefijo NEXT_PUBLIC_:
 * el navegador no debe conocer la URL del BFF ni ningun otro valor de este modulo. Este archivo
 * importa "server-only" para que un intento accidental de importarlo desde un Client Component
 * falle en build, no en produccion.
 */
function required(name: string, value: string | undefined): string {
  if (!value || value.trim() === "") {
    throw new Error(`Falta la variable de entorno requerida: ${name}`);
  }
  return value;
}

export const env = {
  bffBaseUrl: required("PORTAL_BFF_BASE_URL", process.env.PORTAL_BFF_BASE_URL),
  bffTimeoutMs: Number(process.env.PORTAL_BFF_TIMEOUT_MS ?? "10000"),
  correlationHeader: process.env.PORTAL_CORRELATION_HEADER ?? "X-Correlation-ID",
  appName: process.env.PORTAL_APP_NAME ?? "Portal Prepago",
  documentsEnabled: process.env.PORTAL_FEATURE_DOCUMENTS_ENABLED === "true",
  logLevel: process.env.PORTAL_LOG_LEVEL ?? "info",
} as const;
