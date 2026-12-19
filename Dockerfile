FROM node:22.23.4-bookworm-slim AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --ignore-scripts
COPY . .
ENV NITRO_PRESET=node-server
# Node sizes its heap from the machine's memory: 2 GB on an 8 GB Docker VM,
# which the Nitro server build outgrows. Fix the limit so the build does not
# depend on where it runs.
ENV NODE_OPTIONS=--max-old-space-size=4096
RUN pnpm exec nuxi prepare && pnpm build

FROM node:22.23.4-bookworm-slim AS production
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
COPY --from=build /app/.output ./
EXPOSE 3000
CMD ["node", "server/index.mjs"]
