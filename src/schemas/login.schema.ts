import { z } from "zod";

/**
 * Espejo exacto de LoginRequest (BFF) y del formSchema de LoginForm.tsx (legacy). Las reglas de
 * formato (regex) deben coincidir con jakarta.validation en
 * infrastructure/adapter/in/rest/dto/LoginRequest.java para no rechazar en el navegador algo que
 * el BFF aceptaria, ni aceptar algo que el BFF rechazaria.
 */
export const loginSchema = z.object({
  documentType: z.string().min(1, "Tipo de documento es requerido"),
  documentNumber: z
    .string()
    .min(1, "Numero de documento es requerido")
    .regex(/^\d+$/, "Solo se permiten numeros"),
  cardNumber: z
    .string()
    .min(1, "Numero de tarjeta es requerido")
    .regex(/^\d{16}$/, "Error en formato de tarjeta (16 numeros)"),
  personalData: z
    .boolean()
    .refine((val) => val === true, "Debe aceptar el Tratamiento de Datos Personales"),
  termsConditions: z
    .boolean()
    .refine((val) => val === true, "Debe aceptar los Terminos y Condiciones"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
