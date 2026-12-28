FROM oven/bun:1.4.5-slim AS base
WORKDIR /app
COPY package.json bun.lock ./

FROM base AS dependencies
RUN bun install --production --frozen-lockfile --ignore-scripts

FROM base AS builder
ENV HUSKY=0
RUN bun install --frozen-lockfile --ignore-scripts
COPY . .
RUN bun run sync && bun run build

FROM node:24-bookworm-slim AS production
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=builder /app/build ./build
COPY package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD ["node", "-e", "fetch('http://127.0.0.1:3000/fr').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"]
CMD ["node", "build/index.js"]
