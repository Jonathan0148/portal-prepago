import "server-only";
import { callBff } from "@/lib/bffClient";
import { BFF_PATHS } from "@/constants/api";
import type {
  CertificateRequest,
  CertificateResponse,
  DocumentKindRequest,
  PeriodsResponse,
} from "@/types/bff";

/**
 * Documentos/Certificados: implementado en el BFF pero deshabilitado en el frontend legacy
 * (ver DocumentController.java). Este servicio existe y funciona; su exposicion en la UI queda
 * controlada por env.documentsEnabled (ver src/lib/env.ts).
 */
export function getAvailablePeriods(
  body: DocumentKindRequest,
  cookieHeader: string | null,
  correlationId: string,
) {
  return callBff<PeriodsResponse>({
    method: "POST",
    path: BFF_PATHS.documentsPeriods,
    correlationId,
    cookieHeader,
    body,
  });
}

export function getCertificate(
  body: CertificateRequest,
  cookieHeader: string | null,
  correlationId: string,
) {
  return callBff<CertificateResponse>({
    method: "POST",
    path: BFF_PATHS.documentsCertificates,
    correlationId,
    cookieHeader,
    body,
  });
}
