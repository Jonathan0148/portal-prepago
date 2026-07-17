import type { ApiErrorResponse } from "@/types/bff";

export interface ApiCallResult<T> {
  ok: boolean;
  status: number;
  data: T | ApiErrorResponse;
}

/**
 * Fetch same-origin hacia las rutas /api/v1/* propias de este proyecto (nunca hacia el BFF
 * directamente). El navegador envia la cookie de sesion automaticamente por ser same-origin; no
 * hace falta (ni se debe) leerla ni adjuntarla manualmente desde JavaScript.
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiCallResult<T>> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  const data = (await response.json().catch(() => ({}))) as T | ApiErrorResponse;
  return { ok: response.ok, status: response.status, data };
}

export function isApiError(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === "object" &&
    value !== null &&
    "code" in value &&
    "message" in value &&
    "correlationId" in value
  );
}
