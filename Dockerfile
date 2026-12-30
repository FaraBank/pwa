# syntax=docker/dockerfile:1
ARG ND_VER
ARG OG_VER

# 1. Generate the API client. Keep OG_VER in sync with openapitools.json.
FROM --platform=$BUILDPLATFORM openapitools/openapi-generator-cli:v${OG_VER} AS api
WORKDIR /api
COPY deps/PublicVersion1.json ./
RUN /usr/local/bin/docker-entrypoint.sh generate -i PublicVersion1.json -g typescript-fetch -o gen/pub

# 2. Build the app. The output is static, so one build serves every target platform.
FROM --platform=$BUILDPLATFORM node:${ND_VER} AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
	npm ci

COPY . .
COPY --from=api /api/gen ./src/api/gen
RUN npm run build

# 3. Install only what the server needs at runtime.
FROM --platform=$BUILDPLATFORM node:${ND_VER} AS prod-deps
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
	npm ci --omit=dev

# 4. Serve it. Settings are read from the environment when the container starts.
FROM node:${ND_VER} AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY --chown=node:node package.json server.js ./
COPY --chown=node:node --from=prod-deps /app/node_modules ./node_modules
COPY --chown=node:node --from=build /app/build ./build

USER node
EXPOSE 3000

CMD ["node", "server.js"]
