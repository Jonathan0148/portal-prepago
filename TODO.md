# TODO — Pendientes reales para Fase 3.3 o posteriores

- [ ] Disponer de un entorno de microservicios (real o mock/simulado) para validar el camino
      feliz completo end-to-end (login exitoso → dashboard con datos reales → bloqueo/cambio de
      PIN/correo → logout), tanto manualmente como en las 4 pruebas Playwright ya preparadas en
      `e2e/authenticated-flows.spec.ts`.
- [ ] Ejecutar `docker build` en un entorno con Docker disponible y validar el contenedor
      resultante contra un BFF real (o contra el mismo entorno de microservicios simulados).
- [ ] Definir e integrar NGINX / Docker Compose general (explícitamente fuera de alcance de la
      Fase 3.2, sección 31 del prompt).
- [ ] Decidir si se habilita `PORTAL_FEATURE_DOCUMENTS_ENABLED` en algún ambiente, y validar
      Extractos/Certificados con datos reales.
- [ ] Evaluar una auditoría de accesibilidad automatizada (axe-core) y con lector de pantalla.
- [ ] Revisar si el offset de `authorizationNumber` (comisión/IVA/GMF) debe formalizarse en el
      contrato del BFF; si se documenta, implementarlo en `MovementsTable.tsx`.
- [ ] Revisar la vulnerabilidad moderada de `postcss` (transitiva de `next`) cuando Next.js
      publique una versión con la dependencia interna actualizada.
