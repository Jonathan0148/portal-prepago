import "server-only";
import { env } from "@/lib/env";

type Level = "debug" | "info" | "warn" | "error";

const LEVEL_ORDER: Record<Level, number> = { debug: 0, info: 1, warn: 2, error: 3 };

/**
 * Logger de servidor minimo. Recibe siempre un objeto de contexto explicito para evitar que se
 * cuelen accidentalmente cuerpos completos de request/response (seccion 17/22 del prompt de
 * Fase 3.2): nunca loguear PAN, PIN, OTP, password, tokens ni la cookie de sesion.
 */
function shouldLog(level: Level): boolean {
  const configured = LEVEL_ORDER[(env.logLevel as Level) ?? "info"] ?? LEVEL_ORDER.info;
  return LEVEL_ORDER[level] >= configured;
}

function write(level: Level, message: string, context?: Record<string, unknown>) {
  if (!shouldLog(level)) return;
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  };
  const line = JSON.stringify(entry);
  if (level === "error") {
    console.error(line);
  } else if (level === "warn") {
    console.warn(line);
  } else {
    console.log(line);
  }
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>) => write("debug", message, context),
  info: (message: string, context?: Record<string, unknown>) => write("info", message, context),
  warn: (message: string, context?: Record<string, unknown>) => write("warn", message, context),
  error: (message: string, context?: Record<string, unknown>) => write("error", message, context),
};
