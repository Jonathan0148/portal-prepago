# Imagen del frontend Next.js del Portal Prepago. Solo este servicio: la integracion definitiva
# con NGINX/Docker Compose general queda fuera de esta fase (seccion 31 del prompt de Fase 3.2).

# ---- Dependencias ----
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm ci

# ---- Build ----
FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Placeholder NO real solo para que "next build" pueda evaluar src/lib/env.ts durante la fase de
# analisis estatico; el valor real se inyecta siempre en tiempo de despliegue (ENV de esta etapa
# de build no persiste a la etapa runtime de mas abajo, por diseño de los multistage builds).
ENV PORTAL_BFF_BASE_URL=http://bff-build-placeholder:8080
RUN npm run build

# ---- Runtime ----
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S nextjs && adduser -S nextjs -G nextjs

# output: standalone (next.config.ts) copia solo lo estrictamente necesario para ejecutar.
COPY --from=build /app/public ./public
COPY --from=build --chown=nextjs:nextjs /app/.next/standalone ./
COPY --from=build --chown=nextjs:nextjs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000

# Sin secretos embebidos: PORTAL_BFF_BASE_URL y demas variables se inyectan en tiempo de
# despliegue (ver .env.example / README). server.js es el entrypoint que genera "next build"
# en modo standalone (next start no lo soporta directamente).
ENV PORT=3000 HOSTNAME=0.0.0.0

HEALTHCHECK --interval=30s --timeout=3s --start-period=15s --retries=3 \
    CMD wget -qO- http://localhost:3000/login || exit 1

ENTRYPOINT ["node", "server.js"]
