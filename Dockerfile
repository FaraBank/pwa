# syntax=docker/dockerfile:1
ARG ND_VER=24-slim
ARG NX_VER=alpine
ARG OG_VER=7.23.0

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

# 3. Serve it with nginx. Settings are read from the environment when the container starts.
FROM nginx:${NX_VER} AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 docker/runtime-config.sh /docker-entrypoint.d/50-runtime-config.sh
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
