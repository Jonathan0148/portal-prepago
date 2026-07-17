import { z } from "zod";

/** Espejo de ValidateOtpRequest (BFF) y del formSchema de OTPModal.tsx (legacy). */
export const otpSchema = z.object({
  otpNumber: z
    .string()
    .min(4, "El OTP debe tener 4 digitos")
    .regex(/^\d+$/, "Solo se permiten numeros")
    .regex(/^\d{4}$/, "Error en formato de codigo OTP (4 numeros)"),
});

export type OtpFormValues = z.infer<typeof otpSchema>;

/** Reglas de negocio del flujo OTP evidenciadas en OTPModal.tsx (legacy): 3 intentos antes de
 * exigir reenvio. */
export const OTP_MAX_ATTEMPTS = 3;
