# Decisiones de arquitectura — Frontend Next.js Portal Prepago

## 1. Server Components vs Client Components

Por defecto todo es Server Component. Se usa `"use client"` únicamente donde hay una razón
técnica concreta:

- Formularios (`LoginForm`, `BlockCardForm`, `PasswordChangeForm`, `EmailChangeForm`,
  `OtpGateDialog`, `DocumentFlowClient`): necesitan estado local, eventos y React Hook Form.
- `AppShell`: estado de apertura del drawer y `useMediaQuery` (API del navegador).
- `ThemeRegistry`: `AppRouterCacheProvider` de MUI exige ejecutar en cliente para registrar
  estilos de Emotion durante el streaming SSR.
- `CardNumberContext`: `useState` en memoria del navegador.

Las páginas (`page.tsx`) permanecen Server Components: obtienen la sesión con
`requireSessionOrState()` y pasan solo los datos ya resueltos a los Client Components hijos.

## 2. Route Handlers vs Server Actions

Se eligieron **Route Handlers** (`src/app/api/v1/*/route.ts`) para las 10 operaciones del
contrato del BFF, no Server Actions, porque:

- el contrato del BFF ya es un contrato HTTP explícito (método + path + status + `ApiErrorResponse`)
  que conviene preservar 1:1 como lo pide la sección 11 del prompt de Fase 3.2;
- los formularios necesitan leer `status` HTTP y el cuerpo `ApiErrorResponse` para decidir el
  mensaje mostrado, algo directo con `fetch` + Route Handler y más indirecto con Server Actions
  (que normalizan la respuesta a un valor de retorno, no a un status HTTP);
- evita duplicar la misma operación en dos mecanismos distintos sin necesidad (sección 12 del
  prompt): cada operación del BFF tiene **un solo** punto de entrada server-side.

No se usaron Server Actions en esta fase. Si en la Fase 3.3 se requiere progressive enhancement
(formularios funcionando sin JavaScript), se puede reevaluar envolver estos mismos Route Handlers
con Server Actions delgadas, sin duplicar lógica de negocio.

## 3. Estado global

No se usa Redux ni ninguna librería de estado global. Se prefirió:

- **Estado derivado del servidor**: `SessionResponse` se obtiene fresco en cada página protegida
  (`requireSessionOrState`, memoizado por request con `React.cache` para evitar una segunda
  llamada al BFF dentro de la misma carga de página — ver `src/lib/session.ts`).
- **Contextos pequeños y específicos**: un único contexto (`CardNumberContext`) para el único
  dato que realmente necesita sobrevivir la navegación cliente entre páginas dentro de la misma
  pestaña (el número completo de tarjeta, nunca persistido).
- **Estado local** en cada formulario (React Hook Form).

Redux del legacy no se reutilizó: guardaba el token técnico en `authSlice`, exactamente el tipo
de dato que ya no debe existir en el navegador tras la Fase 3.1.

## 4. Reutilización de MUI

Se mantiene Material UI (v9, compatible con React 19) porque el legacy ya lo usaba extensivamente
y migrar a otra librería de UI habría sido una reescritura visual innecesaria fuera del alcance de
esta fase. Se reutilizan la paleta de marca (`#00305B` / `#FFDE00`) y el patrón de botones tipo
píldora (`borderRadius: 30`) mediante un tema centralizado (`src/styles/theme.ts`), en vez de
repetir estilos inline por componente como hacía el legacy.

Se usa el campo de selección **nativo** de MUI (`slotProps.select.native`) para el tipo de
documento en el login, en vez del `Select` enriquecido por defecto: es más accesible (elemento
`<select>` real, navegable por teclado sin JavaScript adicional) y más simple de probar.

## 5. Manejo de sesión

La sesión completa vive en el BFF (cookie `HttpOnly` cifrada JWE). Este frontend:

- nunca la lee ni interpreta, solo la reenvía como texto opaco (`src/lib/sessionCookie.ts`);
- usa `middleware.ts` únicamente como optimización de redirección rápida ante la ausencia total
  de cookie — **no** es la fuente de autoridad;
- la fuente de autoridad es siempre `GET /api/v1/session` contra el BFF real, ejecutada en el
  layout del grupo `(protected)` y en cada página que necesita datos de sesión.

Esto evita crear una segunda sesión paralela en Next.js (prohibido explícitamente en la sección 15
del prompt de Fase 3.2).

## 6. Estrategia de integración con el BFF

Un único cliente HTTP server-only (`src/lib/bffClient.ts`) centraliza: timeout propio vía
`AbortController` (independiente del timeout interno del BFF), propagación de
`X-Correlation-ID`, reenvío de la cookie de sesión, y traducción de fallos de red/timeout a un
`ApiErrorResponse` sintético con el mismo formato que el BFF — así el resto del frontend nunca
necesita distinguir entre "error real del BFF" y "el BFF no respondió", ambos llegan como el mismo
tipo de dato.

No se implementa Retry ni Circuit Breaker en este frontend (ver también la Fase 3.1B del BFF, que
los eliminó por la misma razón): cada operación produce como máximo una llamada al BFF por
solicitud del navegador.

## 7. Número completo de tarjeta en memoria

El BFF, deliberadamente, nunca vuelve a exponer el número completo de tarjeta después del login
(`SessionResponse` solo trae `cardNumberMasked`), pero `ChangeCardStatusRequest`/`ChangePinRequest`
lo exigen completo y el BFF valida que coincida con la sesión antes de invocar el microservicio.
Se resolvió con un contexto en memoria (`CardNumberContext`) poblado en el login, con reingreso y
validación client-side (comparación de últimos 4 dígitos) si se pierde por un refresh completo del
navegador — mismo patrón que el frontend legacy mantenía con Redux en memoria (nunca persistido).

## 8. Descarga de documentos (Extractos/Certificados)

En vez de agregar la dependencia `downloadjs` que usaba el legacy, se implementó la descarga del
PDF en base64 con las APIs nativas del navegador (`Blob` + `URL.createObjectURL`), evitando una
dependencia adicional para una función de una sola línea.
