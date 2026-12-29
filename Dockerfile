# syntax=docker/dockerfile:1
ARG ND_VER=24-slim
ARG NX_VER=alpine

# 1. Build the app. The output is static, so one build serves every target platform.
FROM --platform=$BUILDPLATFORM node:${ND_VER} AS build
WORKDIR /app

COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm \
	npm ci

COPY . .
RUN npm run build

# 2. Serve it with nginx. Settings are read from the environment when the container starts.
FROM nginx:${NX_VER} AS runtime
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY --chmod=755 docker/runtime-config.sh /docker-entrypoint.d/50-runtime-config.sh
COPY --from=build /app/build /usr/share/nginx/html

EXPOSE 80
