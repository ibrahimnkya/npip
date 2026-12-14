FROM node:22-bookworm-slim AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && npm install -g prisma@5.21.1
RUN apt-get update && apt-get install -y openssl ca-certificates

FROM base AS deps
WORKDIR /app


COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY apps/web/package.json ./apps/web/
COPY apps/api/package.json ./apps/api/
COPY packages/db/package.json ./packages/db/
COPY packages/types/package.json ./packages/types/

RUN pnpm install --no-frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app ./
COPY . .

# IMPORTANT: Prisma via pnpm
RUN cd packages/db && prisma generate

# The build imports the db package, which requires DATABASE_URL to be set; it does
# not connect. The real value is given to the running container.
ENV DATABASE_URL="postgresql://build:build@localhost:5432/build"
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm --filter @tiips/web build

# Next's standalone output does not include Prisma's query engine under pnpm.
# Collect it (and the schema) so the runner can put them next to the server bundle.
RUN mkdir -p /prisma-runtime \
 && cp node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client/libquery_engine-*.so.node /prisma-runtime/ \
 && cp node_modules/.pnpm/@prisma+client@*/node_modules/.prisma/client/schema.prisma /prisma-runtime/

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV HOSTNAME="0.0.0.0"
ENV PORT=3000
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=builder /app/apps/web/public ./apps/web/public
COPY --from=builder /app/apps/web/.next/standalone ./
COPY --from=builder /app/apps/web/.next/static ./apps/web/.next/static
COPY --from=builder /app/packages/db ./packages/db
COPY --from=builder /prisma-runtime/ ./apps/web/.next/server/

EXPOSE 3000
CMD ["node", "apps/web/server.js"]
