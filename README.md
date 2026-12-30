# pwa-fab

React + Vite + MUI app with English and Persian (LTR/RTL), and OAuth 2.0 / OpenID Connect sign-in.

## Run locally

```bash
npm install
npm run apiGen   # generates the API client; needs Java
npm run dev   # app on :5191
```

Other scripts: `npm test`, `npm run lint`, `npm run build` (output in `build/`).

Sign-in uses the Keycloak from this project's Docker stack (http://localhost:19213, realm `fab`), so start it first with
`./recompose.ps1`. Its Keycloak image is built in `svc-fab` and must include the `PWA` client from `fab.json`.

## Configuration

The app reads two settings when it starts, so one build works in every environment: `FAB_AUTH_REALM_URL` (Keycloak realm
URL) and `FAB_API_URL`. In development they come from `.env` (see `env.example`); in the container, from its environment.
The Keycloak realm needs a public client named `PWA` with redirect URI `<origin>/auth/callback`, post-logout URI
`<origin>/` and web origin `<origin>`.

## Docker

The image runs `server.js`, which needs only what is in `dependencies`. Libraries bundled into the app go in
`devDependencies`, so they stay out of the image.

- `./docker.ps1` builds `ghcr.io/farabank/pwa-local:<branch>`.
- `./recompose.ps1` builds and starts the app with its API, Keycloak and other services: app on
  http://localhost:19291, API on :19200, Keycloak on :19213. `./decompose.ps1` removes it all, including data.
- `.github/workflows/build.yml` lints, tests and pushes `ghcr.io/farabank/pwa-dev:<branch>` on every push. It needs the
  `FAB_REPOS_RO_FG_PAT` secret.

## How it works

- **Add a language:** add `src/i18n/locales/<code>.json`, register it in `src/i18n/index.ts`, and add an entry in
  `src/i18n/languages.ts`. Tests check that every language has all strings.
- **RTL:** write normal left/right MUI styles; they are flipped automatically for RTL languages.
- **API calls:** use the generated clients in `src/api/publicClient.ts`, such as `currenciesApi.listCurrencies()`. They add
  the access token and refresh it when needed.
- **Update the API client:** `npm run apiGet` downloads the public spec to `deps/` and runs `npm run apiGen`, which
  regenerates `src/api/gen/pub`. The download uses the `api-fab` stack (http://localhost:19390) unless `FAB_API_URL` is
  set in your shell.
- **Tokens** are kept in `sessionStorage`, so a script injection (XSS) could read them. For production banking use,
  consider a backend-for-frontend that keeps tokens on the server.
