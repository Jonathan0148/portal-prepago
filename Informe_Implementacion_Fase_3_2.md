# Informe de implementación — Fase 3.2 — Frontend Next.js Portal Prepago

## 1. Fuentes revisadas

- BFF completo: `04-backend-bff/portal-prepago-bff/` — README, los 5 Controllers
  (`SessionController`, `OtpController`, `CardController`, `AccountController`,
  `DocumentController`), los 13 DTOs REST, `SecurityConfig`/`SessionCookieAuthenticationFilter`,
  `GlobalExceptionHandler`/`ErrorCategory`, `application.yml`, y la suite de pruebas existente
  (para confirmar nombres de campos, validaciones exactas y comportamiento real, no supuesto).
- Frontend legacy: `02-frontend-actual/prepaid-baas-front-1/` — `App.tsx` (rutas activas/
  comentadas), `package.json`, páginas, componentes, esquemas Zod, tipos, constantes, hooks y
  capa de servicios Axios/JWE (para excluirla explícitamente).
- Documentación y lineamientos disponibles en `01-documentacion/` y `03-contratos-microservicios/`.

## 2. Ruta exacta del proyecto generado

```
/Users/analyruiz/PROYECTOS/PortalPrepago/DOC PREPAGOS/07-frontend-next/portal-prepago-next/
```

## 3. Arquitectura implementada

Next.js 15.5.20 (App Router) + React 19.2.7 + TypeScript estricto. Navegador → Route Handlers
same-origin (`/api/v1/*`) → BFF real (server-to-server, nunca desde el navegador). Ver `README.md`
sección 2 para el árbol completo y `DECISIONS.md` para cada decisión de diseño.

## 4. Páginas creadas

`/login`, `/dashboard`, `/block-card`, `/password-change`, `/email-change`, `/documents`
(deshabilitada por defecto), `/certificates` (deshabilitada por defecto), más `not-found`,
`error` (global y del grupo protegido) y `loading` compartidos.

## 5. Componentes reutilizados

Paleta de marca y patrón de botones tipo píldora, estructura de `AppBar`+`Drawer`, `InfoCard`,
`BlockedCardAlert`, patrón de tabla de movimientos, límite de 3 intentos de OTP, todas las reglas
Zod (login, cambio de PIN con regla "máx. 2 repeticiones", cambio de correo con confirmación,
OTP). Detalle completo en `MIGRATION_MAP.md`.

## 6. Componentes reescritos

Toda la capa de acceso a datos (Axios + JWE → `fetch` server-only contra el BFF), el guard de
rutas (`PrivateRoute` de React Router/Redux → middleware + chequeo autoritativo contra el BFF), y
el manejo de sesión (Redux con token bearer → cookie opaca del BFF + `CardNumberContext` en
memoria solo para el número completo de tarjeta).

## 7. Integraciones BFF utilizadas

Las 10 del contrato público, sin inventar ninguna adicional y sin llamar directamente a ningún
microservicio (ver tabla en `README.md` sección 6).

## 8. Route Handlers

10, uno por endpoint del BFF (`src/app/api/v1/**/route.ts`), todos usando el mismo cliente
server-only (`src/lib/bffClient.ts`) y los mismos helpers (`src/lib/routeHandlerHelpers.ts`) para
preservar status, cuerpo, `Set-Cookie` y `X-Correlation-ID` de forma consistente.

## 9. Server Actions

No se implementaron en esta fase (ver justificación en `DECISIONS.md` sección 2): los Route
Handlers ya preservan 1:1 el contrato HTTP del BFF, que es lo que la fase pide priorizar.

## 10. Manejo de sesión

Cookie opaca `HttpOnly` del BFF, nunca leída ni interpretada por este frontend; validación
autoritativa siempre vía `GET /api/v1/session` (memoizada por request con `React.cache` para
evitar una segunda llamada innecesaria dentro de la misma carga de página — detalle encontrado y
corregido durante la implementación, ver sección 21).

## 11. Seguridad

Sin JWE, sin credenciales técnicas, sin `NEXT_PUBLIC_*` para datos de servidor, sin tokens en
`localStorage`/`sessionStorage`, copiar/pegar deshabilitado en campos de PIN, `PORTAL_BFF_BASE_URL`
confirmado ausente de todo bundle cliente (`grep` sobre `.next/static`).

## 12. Manejo de errores

Todo error se muestra usando `ApiErrorResponse.message` (nunca stack traces, nombres de clase ni
URLs internas), con `correlationId` visible. Verificado con timeout, error de conexión (503/504),
validación (400) y no autorizado (401) — ver evidencia real en la sección 17.

## 13. Correlación

`X-Correlation-ID` se genera si no viene uno con formato válido, se reutiliza si ya viene, y se
propaga de extremo a extremo. Verificado con un valor arbitrario enviado por el cliente,
conservado exacto en la respuesta (sección 17).

## 14. Accesibilidad

Etiquetas asociadas a cada control, `select` nativo (no el enriquecido de MUI) para navegación
por teclado sin JavaScript adicional, `role="alert"` en errores, foco visible
(`:focus-visible` global), semántica HTML. No se ejecutó una auditoría automatizada formal (ver
`KNOWN_LIMITATIONS.md`).

## 15. Pruebas

55 pruebas unitarias/integración (Vitest, 0 fallos) + 13 pruebas E2E (Playwright: 9 pasaron
realmente, 4 omitidas explícitamente por dependencia de ambiente). Detalle completo con lo que
cubre cada una en `IMPLEMENTATION_SUMMARY.md`.

## 16. Comandos ejecutados

```bash
npm install
npm run lint
npm run type-check
npm run test          # vitest run
npm run build         # next build
npx playwright install --with-deps chromium
npx playwright test
mvn spring-boot:run -Dspring-boot.run.profiles=local   # BFF real, sin modificar
node .next/standalone/server.js                         # verificacion manual del entrypoint Docker
```

## 17. Resultados reales

| Comando | Resultado |
|---|---|
| `npm install` | 504 paquetes instalados; 2 vulnerabilidades moderadas (transitivas de `next`, sin fix seguro disponible) |
| `npm run lint` | 0 errores, 0 advertencias |
| `npm run type-check` | 0 errores |
| `npm run test` | **55 pruebas, 0 fallos** (14 archivos) |
| `npm run build` | Exitoso — 21 rutas generadas, todas dinámicas salvo `/_not-found` |
| `npx playwright test` (con BFF real corriendo) | **9 pasaron, 4 omitidas** (0 fallos reales) |
| Verificación manual con BFF real: `GET /api/v1/session` sin cookie | `401 PORTAL-401-01` |
| Verificación manual: login con body inválido | `400 PORTAL-400` |
| Verificación manual: login con formato válido, microservicios no disponibles | `503 PORTAL-503` |
| Verificación manual: correlation id de extremo a extremo | Conservado exacto |
| Verificación manual: bundle cliente sin `PORTAL_BFF_BASE_URL`/`localhost:8080` | Confirmado (sin coincidencias) |
| `docker build` | **No ejecutado** (Docker CLI/daemon no disponible en este entorno) |
| Verificación alternativa: `node .next/standalone/server.js` | `200` en `/login`, arranque correcto |

## 18. Archivos creados

Proyecto completo nuevo: 89 archivos en `src/`/`e2e/` más configuración (`package.json`,
`tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.ts`,
`playwright.config.ts`, `Dockerfile`, `.env.example`, los 6 documentos obligatorios +
`MIGRATION_MAP.md`). Detalle en `IMPLEMENTATION_SUMMARY.md`.

## 19. Archivos modificados

Ninguno fuera de `07-frontend-next/portal-prepago-next/`.

## 20. Archivos no modificados

`04-backend-bff/portal-prepago-bff/**` y `02-frontend-actual/prepaid-baas-front-1/**` — confirmado
explícitamente antes de cerrar la fase (ningún archivo con fecha de modificación durante esta
sesión, ver comando de verificación en el propio historial de la tarea). También sin cambios:
`01-documentacion/`, `03-contratos-microservicios/`, `05-infraestructura/`, `06-lineamientos/`.

## 21. Pendientes

Ver `TODO.md`. El de mayor impacto: no hay entorno de microservicios legacy (real o simulado)
disponible para ejercitar el login exitoso completo end-to-end; todo lo demás del contrato (rutas
protegidas, manejo de errores 400/401/503, correlación, cookies) sí se verificó contra un BFF real.

Durante la implementación se detectó y corrigió un hallazgo propio (no un defecto preexistente):
`requireSessionOrState()` se invoca tanto desde el layout protegido como desde cada página; sin
memoización por request esto habría generado un `correlationId` distinto y una llamada duplicada
al BFF en cada carga de página. Se envolvió con `React.cache()` (`src/lib/session.ts`) para
garantizar una sola llamada real por carga de página.

## 22. Riesgos

Ver `KNOWN_LIMITATIONS.md`. Ninguno bloqueante para continuar a la Fase 3.3.

## 23. Recomendación para Fase 3.3

Antes de integrar NGINX/Compose general: (1) disponer de microservicios reales o mockeados para
validar el camino feliz completo, (2) ejecutar `docker build` en un entorno con Docker, (3)
decidir si se habilita Extractos/Certificados.

---

### Clasificación explícita (Implementado / Simulado / No ejecutado / Pendiente de ambiente / Pendiente funcional / Pendiente contractual)

- **Implementado y verificado con el BFF real**: las 10 integraciones BFF, manejo de sesión,
  protección de rutas, manejo de errores 400/401/503, correlación, todas las páginas y
  formularios, las 55 pruebas unitarias/integración, 9 de las 13 pruebas E2E.
- **Implementado pero deshabilitado por diseño** (no un defecto): Extractos y Certificados
  (`PORTAL_FEATURE_DOCUMENTS_ENABLED=false`).
- **No ejecutado**: `docker build` (sin Docker en este entorno); verificado por vía alternativa
  (entrypoint standalone directo).
- **Pendiente de ambiente**: login exitoso end-to-end completo y las 4 pruebas E2E que dependen de
  él; validación de `docker build` real.
- **Pendiente funcional**: desglose de comisión/IVA/GMF en movimientos (offsets no verificables);
  auditoría de accesibilidad automatizada.
- **Pendiente contractual**: ninguno.

---

**Fase 3.2 completada. Se implementó el nuevo frontend Next.js del Portal Prepago consumiendo
exclusivamente el contrato público del BFF. El frontend legacy y el BFF permanecieron sin
modificaciones. El resultado queda preparado para revisión técnica antes de iniciar la Fase 3.3.**
