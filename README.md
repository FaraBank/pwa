# pwa-fab

React + Vite + MUI app with English, Persian and Arabic (LTR/RTL), and OAuth 2.0 / OpenID Connect sign-in.

## Run locally

```bash
npm install
npm run idp   # development identity provider on :4000, any username/password works
npm run dev   # app on :5191
```

Other scripts: `npm test`, `npm run lint`, `npm run build` (output in `build/`).

## Configuration

The app reads two settings when it starts, so one build works in every environment: `FAB_AUTH_REALM_URL` (Keycloak realm
URL) and `FAB_API_URL`. In development they come from `.env` (see `env.example`); in the container, from its environment.
The Keycloak realm needs a public client named `PWA` with redirect URI `<origin>/auth/callback`, post-logout URI
`<origin>/` and web origin `<origin>`.

## Docker

- `./docker.ps1` builds `ghcr.io/farabank/pwa-local:<branch>`.
- `./recompose.ps1` builds and starts the app with its API, Keycloak and other services: app on
  http://localhost:19591, API on :19500, Keycloak on :19513. `./decompose.ps1` removes it all, including data.
- `.github/workflows/build.yml` lints, tests and pushes `ghcr.io/farabank/pwa-dev:<branch>` on every push. It needs the
  `FAB_REPOS_RO_FG_PAT` secret.

## How it works

- **Add a language:** add `src/i18n/locales/<code>.json`, register it in `src/i18n/index.ts`, and add an entry in
  `src/i18n/languages.ts`. Tests check that every language has all strings.
- **RTL:** write normal left/right MUI styles; they are flipped automatically for RTL languages.
- **API calls:** use `apiFetch('/path')` from `src/api/client.ts`. It adds the access token and refreshes it when needed.
- **Tokens** are kept in `sessionStorage`, so a script injection (XSS) could read them. For production banking use,
  consider a backend-for-frontend that keeps tokens on the server.
