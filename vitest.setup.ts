import "@testing-library/jest-dom/vitest";

// Variables server-only requeridas por src/lib/env.ts. Valores de prueba, no reales.
process.env.PORTAL_BFF_BASE_URL ||= "http://bff.test.local";
process.env.PORTAL_BFF_TIMEOUT_MS ||= "1000";
process.env.PORTAL_CORRELATION_HEADER ||= "X-Correlation-ID";
process.env.PORTAL_APP_NAME ||= "Portal Prepago";
process.env.PORTAL_FEATURE_DOCUMENTS_ENABLED ||= "false";
process.env.PORTAL_LOG_LEVEL ||= "error";
