# Limitaciones conocidas — Frontend Next.js Portal Prepago

Clasificadas según la categoría real a la que pertenecen, no como una lista genérica.

## Limitación real

- **Parseo de comisión/IVA/GMF en movimientos**: el frontend legacy descompone
  `authorizationNumber` mediante offsets de substring no documentados formalmente en ningún
  contrato. No fue posible verificar esos offsets exactos, así que `MovementsTable.tsx` muestra el
  campo tal cual lo entrega el BFF en vez de inventar una lógica de parseo no verificada (inventar
  reglas de negocio no evidenciadas está fuera del alcance permitido de esta fase).
- **`npm audit`**: 2 vulnerabilidades moderadas (XSS en versiones antiguas de `postcss`),
  transitivas del propio paquete `next` (su copia interna de `postcss`). La única corrección que
  ofrece `npm audit fix --force` degradaría `next` de 15.5.20 a ~9.x — una regresión inaceptable,
  no aplicada. Requiere que Next.js publique una actualización de su dependencia interna.

## Pendiente contractual

- Ninguno detectado: el contrato público del BFF (10 endpoints, DTOs, `ApiErrorResponse`) se
  consumió íntegro y sin necesidad de inferir nada de los microservicios legacy.

## Pendiente de ambiente

- **Login exitoso end-to-end**: requiere que el BFF pueda autenticarse contra los microservicios
  legacy reales (`authentication`, `master-debit-api`, `prepaid-baas-back-api`), fuera del alcance
  de este frontend y no disponibles en este entorno de referencia. Verificado en su lugar: con el
  BFF real corriendo (perfil `local`), un intento de login con formato válido produce `503
  PORTAL-503` (conexión rechazada hacia el microservicio, comportamiento correcto y controlado).
  Las 4 pruebas E2E que dependen de una sesión autenticada (`e2e/authenticated-flows.spec.ts`)
  quedan preparadas y se omiten automáticamente (`test.skip`) cuando el login no concluye en
  `/dashboard`.
- **`docker build`**: no ejecutado por ausencia de Docker CLI/daemon en este entorno. Verificado
  en su lugar el mismo entrypoint (`node .next/standalone/server.js`) manualmente, con resultado
  exitoso (`200` en `/login`).
- **Diseño responsive en dispositivos reales**: validado con las herramientas de emulación de
  Chromium (Playwright/DevTools) en anchos de escritorio/tablet/móvil vía los breakpoints de MUI;
  no se probó en hardware físico.

## Pendiente funcional

- **Extractos y Certificados**: implementados y funcionales contra el contrato del BFF, pero
  deshabilitados por defecto (`PORTAL_FEATURE_DOCUMENTS_ENABLED=false`), igual que en el frontend
  legacy (rutas comentadas en su `App.tsx`). Habilitar requiere solo cambiar la variable de
  entorno, sin desplegar código nuevo.
- **Auditoría de accesibilidad formal**: se aplicaron etiquetas accesibles, asociación
  label-control, navegación por teclado (incluido el `select` nativo del login), foco visible
  (`:focus-visible` en `globals.css`) y semántica HTML, pero no se ejecutó una auditoría
  automatizada (p. ej. axe-core) ni una revisión con lector de pantalla real.

## Riesgo

- El número completo de tarjeta (necesario para bloqueo/cambio de PIN) vive solo en memoria del
  navegador y se pierde en un refresh completo; el usuario deberá reingresarlo en ese caso
  (validado contra los últimos 4 dígitos de la sesión antes de continuar). Es una decisión
  deliberada de seguridad (ver `DECISIONS.md`), no un defecto, pero afecta la UX si el usuario
  recarga la página a mitad de un bloqueo/cambio de PIN.
