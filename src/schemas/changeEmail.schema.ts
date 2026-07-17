import { z } from "zod";

/**
 * Espejo de ChangeEmailRequest (BFF) + reglas de UX de EmailChangeForm.tsx (legacy): la
 * confirmacion de correo y la regla "el nuevo no puede ser igual al actual" son validaciones de
 * cliente que el BFF no exige explicitamente, pero se preservan por continuidad de UX validada.
 */
export const changeEmailSchema = z
  .object({
    currentEmail: z.string().min(1, "Correo actual es requerido").email("Correo actual no es valido"),
    newEmail: z.string().min(1, "Nuevo correo es requerido").email("Nuevo correo no es valido"),
    confirmEmail: z
      .string()
      .min(1, "Confirmar correo es requerido")
      .email("Confirmar correo no es valido"),
  })
  .superRefine((values, ctx) => {
    if (values.newEmail !== values.confirmEmail) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmEmail"],
        message: "Los correos electronicos no coinciden",
      });
    }
    if (values.currentEmail === values.newEmail) {
      ctx.addIssue({
        code: "custom",
        path: ["newEmail"],
        message: "El correo nuevo no puede ser igual al actual",
      });
    }
  });

export type ChangeEmailFormValues = z.infer<typeof changeEmailSchema>;
