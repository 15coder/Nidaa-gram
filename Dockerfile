FROM node:22-alpine AS builder

RUN npm install -g pnpm@9

WORKDIR /app

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY tsconfig.json tsconfig.base.json ./
COPY lib/ ./lib/
COPY artifacts/api-server/ ./artifacts/api-server/
COPY artifacts/nidaa-gram/ ./artifacts/nidaa-gram/
COPY scripts/ ./scripts/

RUN pnpm install --frozen-lockfile

RUN PORT=3000 BASE_PATH=/ NODE_ENV=production \
    pnpm --filter @workspace/nidaa-gram run build

RUN pnpm --filter @workspace/api-server run build

FROM node:22-alpine

WORKDIR /app

COPY --from=builder /app/artifacts/api-server/dist ./dist/
COPY --from=builder /app/artifacts/nidaa-gram/dist/public ./public/

EXPOSE 8080

ENV NODE_ENV=production
ENV PORT=8080

CMD ["node", "--enable-source-maps", "./dist/index.mjs"]
