import "server-only";
import { randomUUID } from "crypto";
import { env } from "@/lib/env";

/** Mismo formato aceptado por el BFF (CorrelationIdFilter): [a-zA-Z0-9-]{8,64}. */
const VALID_CORRELATION_ID = /^[a-zA-Z0-9-]{8,64}$/;

/**
 * Resuelve el correlation id para una solicitud entrante del navegador: si ya trae uno con
 * formato valido lo reutiliza (permite trazar un flujo iniciado antes de llegar a Next.js);
 * si no, genera uno nuevo. Nunca genera un identificador distinto dentro de la misma operacion
 * (seccion 22 del prompt de Fase 3.2): se calcula una sola vez por request y se reutiliza tanto
 * para la llamada al BFF como para la respuesta al navegador.
 */
export function resolveCorrelationId(incomingHeaderValue: string | null): string {
  if (incomingHeaderValue && VALID_CORRELATION_ID.test(incomingHeaderValue)) {
    return incomingHeaderValue;
  }
  return randomUUID();
}

export function correlationHeaderName(): string {
  return env.correlationHeader;
}
