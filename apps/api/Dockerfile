# Build from the repo root: docker build -f apps/api/Dockerfile .
FROM node:22-alpine AS build
RUN corepack enable
WORKDIR /repo
COPY pnpm-lock.yaml pnpm-workspace.yaml package.json turbo.json tsconfig.base.json ./
COPY packages ./packages
COPY apps/api ./apps/api
RUN pnpm install --frozen-lockfile --filter @breakline/api...
RUN pnpm turbo run build --filter @breakline/api...
RUN pnpm deploy --filter @breakline/api --prod --legacy /out

FROM gcr.io/distroless/nodejs22-debian12:nonroot
WORKDIR /app
COPY --from=build /out .
ENV NODE_ENV=production PORT=3001
EXPOSE 3001
CMD ["dist/server.js"]
