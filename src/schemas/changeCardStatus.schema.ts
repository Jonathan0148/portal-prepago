import { z } from "zod";
import { CARD_STATES } from "@/constants/cardStatus";

/**
 * Espejo de ChangeCardStatusRequest (BFF). BlockCardForm.tsx (legacy) no tiene campos de texto
 * libre: solo dos botones (bloqueo preventivo/permanente) que ya conocen cardNumber y stateCode.
 */
export const changeCardStatusSchema = z.object({
  cardNumber: z.string().regex(/^\d{16}$/, "Error en formato de tarjeta (16 numeros)"),
  stateCode: z.enum([CARD_STATES.PREVENTIVE, CARD_STATES.PERMANENT]),
});

export type ChangeCardStatusValues = z.infer<typeof changeCardStatusSchema>;
