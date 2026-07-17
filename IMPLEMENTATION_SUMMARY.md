# Implementation Summary — Frontend Next.js Portal Prepago (Fase 3.2)

## Alcance

Proyecto nuevo en `07-frontend-next/portal-prepago-next/`, 89 archivos fuente (`src/` + `e2e/`)
más configuración de proyecto. El BFF (`04-backend-bff/portal-prepago-bff`) y el frontend legacy
(`02-frontend-actual/prepaid-baas-front-1`) no fueron modificados.

## Funcionalidades implementadas

| Funcionalidad | Estado |
|---|---|
| Login (documento + tarjeta, consentimientos) | Implementada y habilitada |
| Rehidratación de sesión tras refresh (`GET /api/v1/session`) | Implementada y habilitada |
| Logout | Implementada y habilitada |
| Dashboard (saldo, estado, correo, movimientos) | Implementada y habilitada |
| Bloqueo de tarjeta (preventivo/permanente) + OTP | Implementada y habilitada |
| Cambio de PIN (+ activación de tarjeta inactiva) + OTP | Implementada y habilitada |
| Cambio de correo + OTP | Implementada y habilitada (reactivada vs. legacy, ver `MIGRATION_MAP.md`) |
| Extractos (períodos + descarga) | Implementada, deshabilitada por defecto (bandera server-side) |
| Certificados (períodos + descarga) | Implementada, deshabilitada por defecto (bandera server-side) |
| Protección de rutas (middleware + chequeo autoritativo) | Implementada y habilitada |
| Manejo uniforme de errores (`ApiErrorResponse`) | Implementada y habilitada |
| Propagación de `X-Correlation-ID` | Implementada y habilitada |

## Pruebas ejecutadas y resultados reales

### Unitarias / integración (Vitest)

```
npm run test
```

**Resultado real**: 14 archivos de prueba, **55 pruebas, 0 fallos**. Cubren: 4 esquemas Zod
(login, OTP, cambio de PIN, cambio de correo), `formatCurrency`/`maskEmail`, extracción de cookie
de sesión, `bffClient` (respuesta exitosa con Set-Cookie, timeout, fallo de red, cuerpo no JSON —
todas verificando una sola llamada a `fetch`), 4 Route Handlers completos (`session/login`,
`session` GET, `session/logout`, `documents/periods`) verificando propagación de cookie,
correlación, status y comportamiento del feature-flag, y 2 componentes (`LoginForm`, `ErrorAlert`).

### End-to-end (Playwright)

```
npm run test:e2e
```

**Resultado real (con el BFF real corriendo en `local`, sin microservicios legacy detrás)**: 13
pruebas — **9 pasaron, 4 omitidas explícitamente** (`test.skip`, no fallos) por depender de un
login realmente exitoso contra microservicios legacy no disponibles en este entorno (ver
`KNOWN_LIMITATIONS.md`). Las 9 que pasaron verifican: render y validación del login, rechazo de
tarjeta con formato inválido sin llamar al BFF, respuesta controlada (nunca un crash) ante un
intento de login con formato válido, y protección de rutas (`/dashboard`, `/block-card`,
`/password-change`, `/email-change`, incluida una cookie manipulada) redirigiendo a `/login`.

### Lint, type-check, build

```
npm run lint         → 0 errores, 0 advertencias
npm run type-check   → 0 errores
npm run build         → compilado exitosamente, 21 rutas generadas (10 Route Handlers + 9 páginas
                        + not-found), todas dinámicas salvo /_not-found
```

### Verificación manual contra el BFF real (sin Docker)

Con `mvn spring-boot:run -Dspring-boot.run.profiles=local` (BFF real, sin modificar) y
`npm run start` sirviendo este frontend, se verificó con `curl` a través de este frontend
(no directo al BFF):

| Verificación | Resultado real |
|---|---|
| `GET /api/v1/session` sin cookie | `401 PORTAL-401-01` (del BFF real) |
| `POST /api/v1/session/login` con body inválido | `400 PORTAL-400` (del BFF real) |
| `POST /api/v1/session/login` con formato válido, sin microservicios detrás | `503 PORTAL-503` (del BFF real, conexión rechazada) |
| `X-Correlation-ID` de extremo a extremo | El valor enviado por el cliente se conserva exacto en la respuesta |
| `POST /api/v1/session/logout` sin sesión | `401` (Spring Security del BFF exige autenticación en logout, comportamiento correcto del contrato) |
| Bundle cliente (`.next/static`) | Sin coincidencias de `PORTAL_BFF_BASE_URL` ni `localhost:8080` |

### Docker

`docker build` **no se ejecutó**: no hay Docker CLI/daemon en este entorno (`docker not found`).
En su lugar se verificó el mismo entrypoint que usaría el contenedor
(`node .next/standalone/server.js`, con `public/` y `.next/static` copiados manualmente igual que
lo hace el `Dockerfile`): respondió `200` en `/login`.

## Archivos creados

Todo el proyecto es nuevo (89 archivos en `src/`/`e2e/` + configuración). Puntos de entrada
principales: `src/app/**` (páginas + Route Handlers), `src/lib/**` (cliente BFF, sesión,
correlación, logger), `src/services/**`, `src/schemas/**`, `src/types/bff.ts`,
`src/constants/**`, `src/components/**`, `src/contexts/CardNumberContext.tsx`,
`src/hooks/useEffectiveCardNumber.ts`, `src/middleware.ts`, `e2e/**`, `Dockerfile`,
`playwright.config.ts`, `vitest.config.ts`.

## Archivos modificados

Ninguno fuera de `07-frontend-next/portal-prepago-next/`. El BFF y el frontend legacy permanecen
intactos (no se ejecutó ninguna escritura fuera del directorio de escritura autorizado).

## Archivos NO modificados (confirmado)

- `04-backend-bff/portal-prepago-bff/**`
- `02-frontend-actual/prepaid-baas-front-1/**`
- `01-documentacion/**`, `03-contratos-microservicios/**`, `05-infraestructura/**`, `06-lineamientos/**`

## Pendientes

Ver `TODO.md` y `KNOWN_LIMITATIONS.md`.

## Riesgos

- Sin login exitoso verificable end-to-end en este entorno (depende de microservicios legacy
  reales) — el camino feliz completo (login → dashboard con datos reales) queda **pendiente de
  ambiente**, no de implementación.
- `npm audit` reporta 2 vulnerabilidades moderadas (XSS en `postcss`, transitiva de `next`); la
  única corrección disponible (`npm audit fix --force`) degradaría `next` a una versión muy
  anterior (9.x) — no se aplicó. Pendiente de que Next.js publique una versión con el postcss
  interno actualizado.

## Recomendación para Fase 3.3

Definir un entorno de microservicios (real o simulado/mock) para poder ejecutar el camino feliz
completo de principio a fin (login exitoso, dashboard con datos reales, bloqueo, cambio de PIN,
logout) tanto en Playwright como manualmente, y para poder ejecutar `docker build` en un entorno
con Docker disponible antes de integrar NGINX/Compose general.
