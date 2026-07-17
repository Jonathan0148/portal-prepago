import { z } from "zod";

const pinField = (label: string) =>
  z
    .string()
    .min(1, `${label} es requerido`)
    .regex(/^\d+$/, "Solo se permiten numeros")
    .regex(/^\d{4}$/, "Error en formato de clave (4 numeros)");

function hasDigitRepeatedMoreThanTwice(pin: string): boolean {
  const counts = new Map<string, number>();
  for (const digit of pin) {
    counts.set(digit, (counts.get(digit) ?? 0) + 1);
  }
  return [...counts.values()].some((count) => count > 2);
}

/**
 * Espejo de ChangePinRequest (BFF) + reglas de UX de PasswordChangeForm.tsx (legacy): la
 * confirmacion de clave nueva y el limite "un digito no puede repetirse mas de 2 veces" son
 * validaciones de cliente (el BFF no las exige, solo valida el formato de 4 digitos); se
 * preservan porque son parte de la experiencia validada del legacy.
 */
export const changePinSchema = z
  .object({
    currentPin: pinField("La clave actual"),
    newPin: pinField("La clave nueva"),
    confirmNewPin: pinField("La confirmacion de clave"),
  })
  .superRefine((values, ctx) => {
    if (values.newPin !== values.confirmNewPin) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmNewPin"],
        message: "Las claves nuevas no coinciden",
      });
    }
    if (hasDigitRepeatedMoreThanTwice(values.newPin)) {
      ctx.addIssue({
        code: "custom",
        path: ["newPin"],
        message: "Un numero se puede repetir maximo 2 veces",
      });
    }
  });

export type ChangePinFormValues = z.infer<typeof changePinSchema>;
