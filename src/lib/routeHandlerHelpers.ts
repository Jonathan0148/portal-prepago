import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { resolveCorrelationId, correlationHeaderName } from "@/lib/correlation";
import { buildCookieHeaderFromRaw } from "@/lib/sessionCookie";
import { logger } from "@/lib/logger";
import type { BffResult } from "@/lib/bffClient";
import type { ApiErrorResponse } from "@/types/bff";

/**
 * Traduce un BffResult a la respuesta HTTP que recibe el navegador, preservando estrictamente
 * status, cuerpo (ApiErrorResponse o DTO real) y cualquier Set-Cookie emitido por el BFF
 * (seccion 11 del prompt de Fase 3.2, puntos 5 y 7). Tambien devuelve el correlation id en la
 * respuesta para que el cliente pueda mostrarlo en caso de error.
 */
/** Estados que, por especificacion HTTP, no admiten cuerpo (p. ej. logout responde 204). */
const NO_BODY_STATUSES = new Set([204, 205, 304]);

export function toNextResponse<T>(result: BffResult<T>, correlationId: string): NextResponse {
  const response = NO_BODY_STATUSES.has(result.status)
    ? new NextResponse(null, { status: result.status })
    : NextResponse.json(result.body, { status: result.status });
  response.headers.set(correlationHeaderName(), correlationId);
  for (const setCookie of result.setCookieHeaders) {
    response.headers.append("set-cookie", setCookie);
  }
  return response;
}

export function readCorrelationId(request: NextRequest): string {
  return resolveCorrelationId(request.headers.get(correlationHeaderName()));
}

export function readSessionCookieHeader(request: NextRequest): string | null {
  return buildCookieHeaderFromRaw(request.headers.get("cookie"));
}

function validationError(correlationId: string): NextResponse {
  const body: ApiErrorResponse = {
    code: "PORTAL-400",
    message: "La solicitud no cumple con el formato esperado.",
    correlationId,
    timestamp: new Date().toISOString(),
  };
  const response = NextResponse.json(body, { status: 400 });
  response.headers.set(correlationHeaderName(), correlationId);
  return response;
}

/** Usado por documents/periods y documents/certificates: la funcionalidad esta implementada
 * pero deshabilitada por defecto (mismo estado que en el frontend legacy), controlada por
 * PORTAL_FEATURE_DOCUMENTS_ENABLED (ver src/lib/env.ts). */
export function featureDisabledResponse(correlationId: string): NextResponse {
  const body: ApiErrorResponse = {
    code: "PORTAL-404",
    message: "Esta funcionalidad no esta habilitada.",
    correlationId,
    timestamp: new Date().toISOString(),
  };
  const response = NextResponse.json(body, { status: 404 });
  response.headers.set(correlationHeaderName(), correlationId);
  return response;
}

/**
 * Lee y parsea el body JSON de la solicitud sin registrar su contenido. Si el cuerpo no es JSON
 * valido, retorna null y el llamador debe responder 400 (no se propaga el error crudo).
 */
export async function readJsonBody<T>(
  request: NextRequest,
  correlationId: string,
): Promise<{ body: T } | { errorResponse: NextResponse }> {
  try {
    const body = (await request.json()) as T;
    return { body };
  } catch {
    logger.warn("Cuerpo de solicitud invalido (no JSON)", { correlationId, path: request.nextUrl.pathname });
    return { errorResponse: validationError(correlationId) };
  }
}
