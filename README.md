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

Copy `env.example` to `.env`. Production builds need every value except `VITE_OIDC_SCOPE`. Register the client with
your provider as a public client (PKCE, no secret) with refresh tokens enabled, redirect URI `<origin>/auth/callback`
and post-logout URI `<origin>/`. The host must serve `index.html` for unknown paths.

## How it works

- **Add a language:** add `src/i18n/locales/<code>.json`, register it in `src/i18n/index.ts`, and add an entry in
  `src/i18n/languages.ts`. Tests check that every language has all strings.
- **RTL:** write normal left/right MUI styles; they are flipped automatically for RTL languages.
- **API calls:** use `apiFetch('/path')` from `src/api/client.ts`. It adds the access token and refreshes it when needed.
- **Tokens** are kept in `sessionStorage`, so a script injection (XSS) could read them. For production banking use,
  consider a backend-for-frontend that keeps tokens on the server.
