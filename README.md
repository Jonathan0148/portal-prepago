# Portal Prepago — Frontend Next.js

Frontend Fase 3.2 del Portal Prepago (Coltefinanciera). Consume exclusivamente el contrato
público del BFF (`04-backend-bff/portal-prepago-bff`, Fase 3.1/3.1A/3.1B) como única fuente
técnica de integración. No conoce microservicios internos, Redis, credenciales técnicas ni JWE.

## 1. Objetivo

Reemplazar el frontend legacy (`02-frontend-actual/prepaid-baas-front-1`, Vite + React 18 +
Redux + Axios + node-jose) por una aplicación Next.js 15 / React 19 moderna que:

- solo habla con rutas same-origin propias (`/api/v1/*`), nunca directamente con el BFF ni con
  microservicios;
- no gestiona credenciales técnicas, JWE, ni tokens internos;
- reutiliza de forma consciente la experiencia visual y las validaciones ya probadas del legacy
  (ver `MIGRATION_MAP.md`).

## 2. Arquitectura

```
Navegador
   │  fetch same-origin, cookies automaticas (same-origin)
   ▼
Next.js App Router (Route Handlers /api/v1/*)
   │  fetch server-to-server, cookie reenviada explicitamente, timeout propio (AbortController)
   ▼
BFF (04-backend-bff/portal-prepago-bff) — no modificado
```

```
src/
  app/
    login/                    Pagina publica de inicio de sesion
    (protected)/               Grupo de rutas que exige sesion (layout con chequeo autoritativo)
      dashboard/ block-card/ password-change/ email-change/ documents/ certificates/
    api/v1/*                  Route Handlers — unico punto de salida hacia el BFF
    layout.tsx, error.tsx, not-found.tsx
  components/                 UI compartida (layout, feedback, dashboard, documentos)
  contexts/                   CardNumberContext (numero de tarjeta completo, solo en memoria)
  hooks/                      useEffectiveCardNumber
  lib/                        env, logger, correlacion, cliente BFF, sesion, formato
  services/                   Un modulo server-only por grupo de endpoints del BFF
  schemas/                    Zod (mismas reglas que los DTO del BFF + UX del legacy)
  types/bff.ts                Tipos que reflejan los records Java publicos del BFF
  constants/                  Rutas, endpoints BFF, estados de tarjeta, tipos de documento
  middleware.ts               Redireccion rapida por ausencia de cookie (no autoritativa)
```

Cada archivo con `"use client"` existe porque necesita estado local, formularios, eventos o una
API exclusiva del navegador (formularios OTP/login/PIN/correo, el shell de navegacion). El resto
son Server Components.

## 3. Estructura

Ver árbol de la sección 2. Ver `MIGRATION_MAP.md` para la correspondencia archivo a archivo con
el frontend legacy.

## 4. Ejecución local

```bash
cd 07-frontend-next/portal-prepago-next
cp .env.example .env.local   # ya existe con valores placeholder no reales
npm install
npm run dev
```

Requiere el BFF corriendo (por defecto `http://localhost:8080`, perfil `local`):

```bash
cd 04-backend-bff/portal-prepago-bff
mvn spring-boot:run -Dspring-boot.run.profiles=local
```

Verificado en este entorno: con el BFF real corriendo, `GET /api/v1/session` sin cookie responde
`401 PORTAL-401-01`, un login con body inválido responde `400 PORTAL-400`, y un login con formato
válido pero sin microservicios legacy reales detrás responde `503 PORTAL-503` — todos a través de
este frontend, con el `correlationId` viajando de extremo a extremo (ver `IMPLEMENTATION_SUMMARY.md`).

## 5. Variables

Todas son **solo de servidor** (nunca `NEXT_PUBLIC_*`); ver `.env.example`.

| Variable | Descripción |
|---|---|
| `PORTAL_BFF_BASE_URL` | URL interna del BFF (server-to-server). Nunca se expone al navegador. |
| `PORTAL_BFF_TIMEOUT_MS` | Timeout propio (AbortController) para cada llamada al BFF, por defecto 10000. |
| `PORTAL_CORRELATION_HEADER` | Nombre del header de correlación (debe igualar al del BFF). |
| `PORTAL_APP_NAME` | Nombre visible de la aplicación. |
| `PORTAL_FEATURE_DOCUMENTS_ENABLED` | Habilita Extractos/Certificados (implementado, apagado por defecto). |
| `PORTAL_LOG_LEVEL` | Nivel de logging del servidor (nunca registra payloads sensibles). |

## 6. Integración con el BFF

Contrato público consumido (sin inventar endpoints adicionales):

| Método | Endpoint BFF | Route Handler local |
|---|---|---|
| POST | `/api/v1/session/login` | `src/app/api/v1/session/login/route.ts` |
| POST | `/api/v1/session/logout` | `src/app/api/v1/session/logout/route.ts` |
| GET | `/api/v1/session` | `src/app/api/v1/session/route.ts` |
| POST | `/api/v1/otp/generate` | `src/app/api/v1/otp/generate/route.ts` |
| POST | `/api/v1/otp/validate` | `src/app/api/v1/otp/validate/route.ts` |
| PUT | `/api/v1/cards/status` | `src/app/api/v1/cards/status/route.ts` |
| PUT | `/api/v1/cards/pin` | `src/app/api/v1/cards/pin/route.ts` |
| PUT | `/api/v1/accounts/email` | `src/app/api/v1/accounts/email/route.ts` |
| POST | `/api/v1/documents/periods` | `src/app/api/v1/documents/periods/route.ts` |
| POST | `/api/v1/documents/certificates` | `src/app/api/v1/documents/certificates/route.ts` |

Cada Route Handler: recibe la solicitud del navegador → invoca al BFF server-to-server
(`src/lib/bffClient.ts`) con timeout propio → reenvía body/headers estrictamente necesarios →
propaga `X-Correlation-ID` → reenvía cualquier `Set-Cookie` del BFF → preserva status y
`ApiErrorResponse` tal cual → nunca registra cuerpos sensibles.

## 7. Sesión

La sesión pertenece enteramente al BFF (cookie `PORTAL_PREPAGO_SESSION`, `HttpOnly`, cifrada
JWE). Este frontend:

- nunca lee ni interpreta el valor de la cookie (`src/lib/sessionCookie.ts` solo la extrae/reenvía
  como texto opaco);
- consulta siempre `GET /api/v1/session` para decidir si una sesión es válida
  (`src/lib/session.ts`, `requireSessionOrState`, memoizado por request con `React.cache`);
- el número completo de tarjeta (necesario solo para bloqueo/cambio de PIN, el BFF nunca lo
  vuelve a exponer tras el login) se mantiene en memoria del navegador
  (`CardNumberContext`, `useState`, nunca en `localStorage`/`sessionStorage`) — se pierde en un
  refresh completo, momento en el que el formulario correspondiente pide reingresarlo y lo valida
  contra `cardNumberMasked` antes de continuar;
- no existe una segunda sesión paralela: `middleware.ts` solo hace una redirección rápida por
  ausencia de cookie; la decisión real la toma siempre el layout protegido consultando el BFF.

## 8. Seguridad

- Ninguna URL de microservicio, credencial técnica, clave JWE o token se conoce en este proyecto.
- `PORTAL_BFF_BASE_URL` es server-only; verificado que no aparece en ningún bundle cliente
  (`grep` sobre `.next/static`, ver `IMPLEMENTATION_SUMMARY.md`).
- El PAN completo y el PIN nunca se registran en logs (`src/lib/logger.ts` solo recibe contexto
  explícito, nunca el cuerpo crudo de la solicitud).
- Copiar/pegar deshabilitado en los campos de PIN (paridad con el legacy).
- Errores mostrados al usuario usan siempre `ApiErrorResponse.message` (nunca stack traces,
  nombres de clase ni URLs internas).

## 9. Pruebas

- **Unitarias/integración** (`npm run test`, Vitest): esquemas Zod, `formatCurrency`/`maskEmail`,
  `bffClient` (timeout, error de red, cuerpo no JSON, Set-Cookie), Route Handlers completos
  (login/session/logout/documents con `fetch` mockeado, verificando una sola llamada, propagación
  de cookie y correlación), un componente de formulario (`LoginForm`) y un componente compartido
  (`ErrorAlert`).
- **End-to-end** (`npm run test:e2e`, Playwright): render y validación del login, protección de
  rutas sin sesión (incluida una cookie inválida rechazada por el chequeo autoritativo contra el
  BFF), y un intento de login con formato válido que siempre responde de forma controlada. Los
  flujos que requieren una sesión realmente autenticada (dashboard, bloqueo, cambio de PIN,
  logout) están preparados y se omiten explícitamente si el login no concluye en `/dashboard` —ver
  `KNOWN_LIMITATIONS.md`, dependen de microservicios legacy reales fuera de este alcance.

## 10. Docker

`Dockerfile` multistage (deps → build con placeholder no real → runtime `node:22-alpine`,
`output: standalone`, usuario no root, healthcheck sobre `/login`). `docker build` no se pudo
ejecutar en este entorno por ausencia de Docker CLI/daemon; en su lugar se verificó ejecutando
directamente `node .next/standalone/server.js` (el mismo entrypoint de la imagen), confirmando
que responde `200` en `/login` (ver `IMPLEMENTATION_SUMMARY.md`).

## 11. Rutas

| Ruta | Estado |
|---|---|
| `/login` | Implementada y habilitada |
| `/dashboard` | Implementada y habilitada |
| `/block-card` | Implementada y habilitada |
| `/password-change` | Implementada y habilitada (también cubre activación de tarjeta) |
| `/email-change` | Implementada y habilitada (ver nota en `MIGRATION_MAP.md`) |
| `/documents` | Implementada, deshabilitada por defecto (`PORTAL_FEATURE_DOCUMENTS_ENABLED`) |
| `/certificates` | Implementada, deshabilitada por defecto (`PORTAL_FEATURE_DOCUMENTS_ENABLED`) |
