import "server-only";
import { env } from "@/lib/env";
import { correlationHeaderName } from "@/lib/correlation";
import { logger } from "@/lib/logger";
import type { ApiErrorResponse } from "@/types/bff";

export interface BffCallOptions {
  method: "GET" | "POST" | "PUT";
  path: string;
  correlationId: string;
  /** Valor crudo del header Cookie recibido del navegador, reenviado tal cual (opaco). */
  cookieHeader?: string | null;
  body?: unknown;
}

export interface BffResult<T> {
  status: number;
  ok: boolean;
  body: T | ApiErrorResponse;
  /** Todas las cabeceras Set-Cookie devueltas por el BFF (login/logout), sin interpretarlas. */
  setCookieHeaders: string[];
}

function syntheticError(
  correlationId: string,
  status: number,
  code: string,
  message: string,
): ApiErrorResponse {
  return { code, message, correlationId, timestamp: new Date().toISOString() };
}

/**
 * Unico punto de acceso server-to-server al BFF. Nunca se invoca desde el navegador (solo desde
 * Route Handlers). Aplica un timeout propio con AbortController (independiente de los timeouts
 * internos del BFF) y nunca registra el cuerpo de la solicitud/respuesta ni la cookie.
 */
export async function callBff<T>(options: BffCallOptions): Promise<BffResult<T>> {
  const { method, path, correlationId, cookieHeader, body } = options;
  const url = `${env.bffBaseUrl}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.bffTimeoutMs);

  const headers: Record<string, string> = {
    Accept: "application/json",
    [correlationHeaderName()]: correlationId,
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (cookieHeader) {
    headers["Cookie"] = cookieHeader;
  }

  try {
    const response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
      cache: "no-store",
      redirect: "manual",
    });

    const setCookieHeaders =
      typeof response.headers.getSetCookie === "function" ? response.headers.getSetCookie() : [];

    let parsed: unknown = null;
    const text = await response.text();
    if (text.length > 0) {
      try {
        parsed = JSON.parse(text);
      } catch {
        logger.error("Respuesta del BFF con cuerpo no JSON", {
          path,
          status: response.status,
          correlationId,
        });
        return {
          status: 502,
          ok: false,
          body: syntheticError(
            correlationId,
            502,
            "PORTAL-502",
            "El servicio de integracion respondio con un error.",
          ),
          setCookieHeaders,
        };
      }
    }

    return {
      status: response.status,
      ok: response.ok,
      body: (parsed ?? {}) as T | ApiErrorResponse,
      setCookieHeaders,
    };
  } catch (error) {
    const isAbort = error instanceof Error && error.name === "AbortError";
    if (isAbort) {
      logger.warn("Timeout llamando al BFF", { path, correlationId });
      return {
        status: 504,
        ok: false,
        body: syntheticError(
          correlationId,
          504,
          "PORTAL-504",
          "El servicio no respondio a tiempo, intente nuevamente.",
        ),
        setCookieHeaders: [],
      };
    }
    logger.error("Fallo de conectividad hacia el BFF", { path, correlationId });
    return {
      status: 503,
      ok: false,
      body: syntheticError(
        correlationId,
        503,
        "PORTAL-503",
        "El servicio no esta disponible en este momento.",
      ),
      setCookieHeaders: [],
    };
  } finally {
    clearTimeout(timeout);
  }
}
