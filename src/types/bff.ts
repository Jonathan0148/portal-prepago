/**
 * Tipos TypeScript que reflejan exactamente los records Java publicos del BFF
 * (04-backend-bff/portal-prepago-bff/src/main/java/.../infrastructure/adapter/in/rest/dto/).
 * No inventar campos: cualquier cambio aqui debe verificarse contra el DTO Java real.
 */

// ---- Sesion ----

export interface LoginRequest {
  documentType: string;
  documentNumber: string;
  cardNumber: string;
}

export interface MovementResponse {
  transactionDate: string;
  transactionTime: string;
  transactionType: string;
  amount: string;
  authorizationNumber: string;
}

export interface SessionResponse {
  authenticated: boolean;
  cardNumberMasked: string;
  cardStatusCode: string;
  accountNumber: string;
  email: string;
  phoneMasked: string;
  amountAvailable: number;
  movements: MovementResponse[];
  expiresAt: string;
}

// ---- OTP ----

export interface GenerateOtpResponse {
  idOtp: string;
}

export interface ValidateOtpRequest {
  idOtp: string;
  otpNumber: string;
}

export interface ValidateOtpResponse {
  valid: boolean;
}

// ---- Tarjeta ----

export interface ChangeCardStatusRequest {
  cardNumber: string;
  stateCode: string;
}

export interface ChangePinRequest {
  cardNumber: string;
  currentPin: string;
  newPin: string;
}

// ---- Cuenta ----

export interface ChangeEmailRequest {
  currentEmail: string;
  newEmail: string;
}

// ---- Documentos ----

export type DocumentKind = "CERTIFICATE" | "STATEMENT";

export interface DocumentKindRequest {
  kind: DocumentKind;
}

export interface CertificateRequest {
  kind: DocumentKind;
  period: string;
}

export interface PeriodsResponse {
  periods: string[];
}

export interface CertificateResponse {
  documentBase64: string;
}

// ---- Genericos ----

export interface OperationResponse {
  success: boolean;
  message: string;
}

/** Espejo de ErrorCategory.code() del BFF (dominio/exception/ErrorCategory.java). */
export type ApiErrorCode =
  | "PORTAL-400"
  | "PORTAL-401-01"
  | "PORTAL-401-02"
  | "PORTAL-401-03"
  | "PORTAL-401"
  | "PORTAL-403"
  | "PORTAL-404"
  | "PORTAL-502"
  | "PORTAL-504"
  | "PORTAL-503"
  | "PORTAL-502-01"
  | "PORTAL-500";

export interface ApiErrorResponse {
  code: ApiErrorCode | string;
  message: string;
  correlationId: string;
  timestamp: string;
}
