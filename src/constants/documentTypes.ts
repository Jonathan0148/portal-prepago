export interface DocumentTypeOption {
  id: string;
  description: string;
}

/** Espejo exacto de src/constants/documentTypes.ts del frontend legacy (incluye el typo original
 * "TAJETA DE IDENTIDAD" para no alterar un valor que el BFF/microservicio pueda esperar tal cual). */
export const DOCUMENT_TYPES: DocumentTypeOption[] = [
  { id: "01", description: "CEDULA" },
  { id: "02", description: "NIT" },
  { id: "03", description: "CEDULA EXTRANJERIA" },
  { id: "04", description: "TAJETA DE IDENTIDAD" },
  { id: "05", description: "MENORES DE 7 AÑOS" },
  { id: "10", description: "PERMISO PERMANENCIA TEMPORAL" },
  { id: "19", description: "REGISTRO CIVIL" },
];
