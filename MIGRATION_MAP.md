# Mapa de migración — Frontend legacy → Next.js

Fuente legacy: `02-frontend-actual/prepaid-baas-front-1/`. Destino:
`07-frontend-next/portal-prepago-next/`. El legacy no fue modificado.

| Componente legacy | Nueva ubicación Next.js | Endpoint BFF | Acción aplicada | Estado |
|---|---|---|---|---|
| `src/pages/LoginPage.tsx` + `src/components/login/components/LoginForm.tsx` | `src/app/login/page.tsx` + `src/app/login/LoginForm.tsx` | `POST /api/v1/session/login` | Migrado y desacoplado: mismo Zod schema (documentType/documentNumber/cardNumber + consentimientos), sin JWE ni Axios; `fetch` a Route Handler same-origin | Implementado y habilitado |
| `src/pages/Dashboard.tsx` | `src/app/(protected)/dashboard/page.tsx` | `GET /api/v1/session` | Migrado: consume `SessionResponse` en un Server Component (antes: Redux + dos llamadas Axios directas a card-holder/balance) | Implementado y habilitado |
| `src/components/MovementsTable.tsx` | `src/components/dashboard/MovementsTable.tsx` | (incluido en `SessionResponse.movements`) | Migrado el markup MUI; **no** se replicó el parseo de comisión/IVA/GMF por substring de `authorizationNumber` (offsets no verificables contra el contrato) | Implementado parcialmente (ver KNOWN_LIMITATIONS.md) |
| `src/pages/BlockCard.tsx` + `src/components/BlockCardForm.tsx` | `src/app/(protected)/block-card/page.tsx` + `BlockCardForm.tsx` | `PUT /api/v1/cards/status` + OTP | Migrado y desacoplado: mismos dos botones (preventivo/permanente), mismo gate OTP; el cardNumber completo se conserva en memoria (`CardNumberContext`), no en Redux ni storage | Implementado y habilitado |
| `src/pages/PasswordChange.tsx` + `src/components/PasswordChangeForm.tsx` | `src/app/(protected)/password-change/page.tsx` + `PasswordChangeForm.tsx` | `PUT /api/v1/cards/pin` + OTP | Migrado: mismo Zod (confirmación + regla "máx. 2 repeticiones"), mismo bloqueo de copiar/pegar; la etiqueta cambia a "Activación de tarjeta" si `cardStatusCode === INACTIVE`, igual que `MenuItem.tsx` legacy | Implementado y habilitado |
| `src/pages/EmailChange.tsx` + `src/components/EmailChangeForm.tsx` | `src/app/(protected)/email-change/page.tsx` + `EmailChangeForm.tsx` | `PUT /api/v1/accounts/email` + OTP | Migrado: mismo Zod (confirmación + "no puede ser igual al actual"). **Reactivado** respecto al legacy (ver nota abajo) | Implementado y habilitado |
| `src/pages/Documents.tsx` + `DocumentsTable.tsx` | `src/app/(protected)/documents/page.tsx` + `DocumentFlowClient.tsx` (`kind=STATEMENT`) | `POST /api/v1/documents/periods` + `/certificates` | Migrado y funcional; controlado por `PORTAL_FEATURE_DOCUMENTS_ENABLED` | Implementado pero deshabilitado (igual que el legacy) |
| `src/pages/Certificates.tsx` + `CertificatesTable.tsx` | `src/app/(protected)/certificates/page.tsx` + `DocumentFlowClient.tsx` (`kind=CERTIFICATE`) | `POST /api/v1/documents/periods` + `/certificates` | Igual patrón que Documentos | Implementado pero deshabilitado (igual que el legacy) |
| `src/components/OTPModal.tsx` | `src/components/feedback/OtpGateDialog.tsx` | `POST /api/v1/otp/generate` + `/validate` | Migrado: mismo límite de 3 intentos, mismo Zod (4 dígitos); reutilizado por bloqueo/PIN/correo (antes duplicado por invocador) | Implementado y habilitado |
| `src/components/Layout.tsx`, `Header.tsx`, `Drawer.tsx`, `MenuItemsList.tsx` | `src/components/layout/AppShell.tsx` | — | Migrado: mismo patrón AppBar + Drawer permanente/temporal según breakpoint `md`; menú condicional a `documentsEnabled` | Implementado y habilitado |
| `src/components/InfoCard.tsx` | `src/components/dashboard/InfoCard.tsx` | — | Migrado tal cual (tarjeta de estadística) | Implementado y habilitado |
| `src/components/BlockedCardAlert.tsx` | `src/components/dashboard/BlockedCardAlert.tsx` | — | Migrado tal cual | Implementado y habilitado |
| `src/components/PrivateRoute.tsx` (React Router + Redux) | `src/middleware.ts` + `src/app/(protected)/layout.tsx` (`requireSessionOrState`) | `GET /api/v1/session` | Reescrito por completo: ya no depende de Redux ni React Router; el guard autoritativo consulta el BFF real en cada carga de página | Implementado y habilitado |
| `src/lib/utils.ts` (JWE `encryptData`/`decryptData`, `formatCurrency`) | — / `src/lib/format.ts` | — | **JWE excluido** (el BFF cifra server-side); `formatCurrency` migrado tal cual | `formatCurrency`: implementado. JWE: no aplica (movido al BFF en Fase 3.1) |
| `src/hooks/useNodeJose.ts` | — | — | **Excluido explícitamente** (prohibido por la Fase 3.2, sección 17) | No implementado (prohibido) |
| `src/features/*/​*Service.tsx` (Axios directo a microservicios) | `src/services/*.ts` + `src/lib/bffClient.ts` (fetch server-only al BFF) | Todos los endpoints `/api/v1/*` | Reescrito: ninguna llamada directa a microservicios; solo al contrato público del BFF | Implementado y habilitado |
| `src/features/auth/authSlice.tsx` (Redux, guarda el token bearer) | — (no existe equivalente: la sesión vive en la cookie del BFF) | — | **Excluido**: el token técnico nunca llega al navegador (ya lo garantiza el BFF desde la Fase 3.1) | No aplica (arquitectura de sesión distinta) |
| `src/constants/cardStates.ts`, `documentTypes.ts`, `errorMessages.ts`, `successMessages.ts` | `src/constants/cardStatus.ts`, `documentTypes.ts`, `messages.ts` | — | Migrados; los mensajes de error de operación ahora priorizan `ApiErrorResponse.message` del BFF sobre catálogos fijos | Implementado y habilitado |
| `.env.dev` / `.env.qa` / `.env.prod` (`VITE_APP_*`) | `.env.example` (`PORTAL_*`, solo servidor) | — | Ninguna URL o secreto real copiado; variables renombradas y todas server-only | Implementado y habilitado |

## Nota — reactivación de Cambio de correo

El frontend legacy tiene `/email-change` comentado en `App.tsx` (deshabilitado a nivel de router),
pero el BFF **no** documenta esa funcionalidad como deshabilitada (a diferencia de
`DocumentController`, que sí lo indica explícitamente para períodos/certificados). Dado que la
sección 9 del prompt de Fase 3.2 pide implementar `/email-change` como ruta mínima, y el contrato
público (`PUT /api/v1/accounts/email`) está completo y sin advertencias, se implementó **habilitada**
en este frontend nuevo, a diferencia del estado legacy. Documentado también en `DECISIONS.md`.
