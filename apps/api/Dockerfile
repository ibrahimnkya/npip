FROM node:22-bookworm-slim

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && npm install -g prisma@5.21.1
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/db/package.json ./packages/db/
COPY packages/types/package.json ./packages/types/

RUN pnpm install --no-frozen-lockfile

COPY . .

RUN cd packages/db && prisma generate

ENV NODE_ENV=production
EXPOSE 3001

# Apply the schema (refuses changes that would lose data), then start the API.
# The shared db package is TypeScript source, so the API runs through tsx.
CMD ["sh", "-c", "cd packages/db && prisma db push --skip-generate && cd /app && pnpm --filter @tiips/api start:prod"]
