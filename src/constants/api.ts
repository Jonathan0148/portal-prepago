/**
 * Contrato publico del BFF (fuente de verdad: 04-backend-bff/portal-prepago-bff, seccion 4A del
 * prompt de Fase 3.2). No inventar endpoints adicionales.
 */
export const BFF_PATHS = {
  sessionLogin: "/api/v1/session/login",
  sessionLogout: "/api/v1/session/logout",
  session: "/api/v1/session",
  otpGenerate: "/api/v1/otp/generate",
  otpValidate: "/api/v1/otp/validate",
  cardsStatus: "/api/v1/cards/status",
  cardsPin: "/api/v1/cards/pin",
  accountsEmail: "/api/v1/accounts/email",
  documentsPeriods: "/api/v1/documents/periods",
  documentsCertificates: "/api/v1/documents/certificates",
} as const;

/** Nombre de la cookie de sesion emitida por el BFF (bff.session.cookie-name). Solo se usa
 * para saber si reenviarla; el frontend nunca lee ni interpreta su valor. */
export const SESSION_COOKIE_NAME = "PORTAL_PREPAGO_SESSION";
