import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { getSession as fetchSession } from "@/services/sessionService";
import { buildCookieHeaderFromValue } from "@/lib/sessionCookie";
import { SESSION_COOKIE_NAME } from "@/constants/api";
import { resolveCorrelationId, correlationHeaderName } from "@/lib/correlation";
import type { SessionResponse } from "@/types/bff";

export type SessionState =
  | { authenticated: true; session: SessionResponse }
  | { authenticated: false; reason: "no-cookie" | "invalid-or-expired" };

/**
 * Chequeo AUTORIZATIVO de sesion para Server Components: no confia solo en la existencia de la
 * cookie (seccion 16 del prompt de Fase 3.2), siempre consulta GET /api/v1/session en el BFF.
 * El valor de la cookie nunca se lee ni interpreta aqui, solo se reenvia de forma opaca.
 *
 * Envuelto en React cache(): tanto el layout protegido como cada pagina llaman a esta funcion de
 * forma independiente; sin memoizacion por request se generaria un correlationId distinto y se
 * duplicaria la llamada al BFF en cada carga de pagina (viola la seccion 22 del prompt: "no
 * generar identificadores diferentes innecesariamente dentro de la misma operacion").
 */
export const requireSessionOrState = cache(async (): Promise<SessionState> => {
  const cookieStore = await cookies();
  const rawValue = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const cookieHeader = buildCookieHeaderFromValue(rawValue);

  if (!cookieHeader) {
    return { authenticated: false, reason: "no-cookie" };
  }

  const incomingHeaders = await headers();
  const correlationId = resolveCorrelationId(incomingHeaders.get(correlationHeaderName()));

  const result = await fetchSession(cookieHeader, correlationId);
  if (!result.ok) {
    return { authenticated: false, reason: "invalid-or-expired" };
  }
  return { authenticated: true, session: result.body as SessionResponse };
});
