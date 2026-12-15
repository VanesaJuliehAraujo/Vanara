# ─── Stage 1: Dependencies ───────────────────────────────────────────────────
FROM node:20-slim AS deps
WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

# ─── Stage 2: Builder ────────────────────────────────────────────────────────
FROM node:20-slim AS builder
WORKDIR /app
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

COPY package*.json ./
RUN npm ci

COPY . .

# Variables necesarias solo en build time
ARG NEXT_PUBLIC_APP_URL
ENV NEXT_PUBLIC_APP_URL=$NEXT_PUBLIC_APP_URL

RUN npx prisma generate
RUN npm run build

# ─── Stage 3: Runner ─────────────────────────────────────────────────────────
FROM node:20-slim AS runner
WORKDIR /app
RUN apt-get update -y && apt-get install -y --no-install-recommends openssl && rm -rf /var/lib/apt/lists/*

ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser  --system --uid 1001 nextjs --no-create-home --disabled-password

# Archivos de la app (standalone output de Next.js)
COPY --from=builder /app/public                                 ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static     ./.next/static

# Prisma: binarios y schema para poder correr `migrate deploy` al arrancar
COPY --from=builder /app/node_modules/.prisma   ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma   ./node_modules/@prisma
COPY --from=builder /app/node_modules/prisma    ./node_modules/prisma
COPY --from=builder /app/src/infrastructure/database/prisma ./prisma

# Entrypoint: corre migraciones y luego arranca el servidor
COPY docker-entrypoint.sh ./
RUN chmod +x docker-entrypoint.sh

# El output standalone no trae node_modules/.bin: wrapper para el CLI de prisma
# apuntando al schema copiado en ./prisma
RUN mkdir -p node_modules/.bin && \
    printf '#!/bin/sh\nexec node /app/node_modules/prisma/build/index.js "$@" --schema=/app/prisma/schema.prisma\n' > node_modules/.bin/prisma && \
    chmod +x node_modules/.bin/prisma

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["./docker-entrypoint.sh"]
