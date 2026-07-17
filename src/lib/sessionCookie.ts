import "server-only";
import { SESSION_COOKIE_NAME } from "@/constants/api";

/**
 * Aisla la cookie opaca de sesion, sin leer ni interpretar su valor mas alla de reenviarlo tal
 * cual al BFF. Solo se reenvia esta cookie especifica (no todas las que envie el navegador), por
 * minimizacion de datos hacia el BFF.
 */
export function buildCookieHeaderFromRaw(rawCookieHeader: string | null | undefined): string | null {
  if (!rawCookieHeader) return null;
  const pairs = rawCookieHeader.split(";").map((pair) => pair.trim());
  const match = pairs.find((pair) => pair.startsWith(`${SESSION_COOKIE_NAME}=`));
  return match ?? null;
}

export function buildCookieHeaderFromValue(value: string | undefined): string | null {
  if (!value) return null;
  return `${SESSION_COOKIE_NAME}=${value}`;
}
