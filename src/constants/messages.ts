/** Mensajes genericos de respaldo cuando no hay un ApiErrorResponse del BFF disponible (por
 * ejemplo, un fallo de red antes de siquiera obtener respuesta). El mensaje principal a mostrar
 * siempre debe ser ApiErrorResponse.message cuando exista (seccion 21 del prompt de Fase 3.2). */
export const GENERIC_ERROR_MESSAGE = "Ocurrio un error inesperado, intente nuevamente.";
export const SESSION_EXPIRED_MESSAGE = "Su sesion ha expirado. Por favor inicie sesion nuevamente.";
export const SESSION_NOT_FOUND_MESSAGE = "No hay una sesion activa. Por favor inicie sesion.";

export const SUCCESS_MESSAGES = {
  cardBlocked: "La tarjeta fue bloqueada exitosamente.",
  emailChanged: "El correo fue actualizado exitosamente.",
  pinChanged: "La clave fue actualizada exitosamente.",
} as const;
