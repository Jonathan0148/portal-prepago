import { z } from "zod";

/** Espejo de DocumentKindRequest / CertificateRequest (BFF). Funcionalidad implementada pero
 * deshabilitada por defecto (ver src/lib/env.ts, PORTAL_FEATURE_DOCUMENTS_ENABLED). */
export const documentKindSchema = z.object({
  kind: z.enum(["CERTIFICATE", "STATEMENT"]),
});

export const certificateRequestSchema = z.object({
  kind: z.enum(["CERTIFICATE", "STATEMENT"]),
  period: z.string().min(1, "El periodo es requerido"),
});

export type DocumentKindFormValues = z.infer<typeof documentKindSchema>;
export type CertificateRequestFormValues = z.infer<typeof certificateRequestSchema>;
