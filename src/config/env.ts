/** Local defaults match dev/idp.mjs. Production builds must set every value. */
function read(name: string, value: string | undefined, devDefault: string) {
	if (value) return value
	if (import.meta.env.DEV) return devDefault
	throw new Error(`Missing environment variable ${name}`)
}

export const env = {
	oidcAuthority: read('VITE_OIDC_AUTHORITY', import.meta.env.VITE_OIDC_AUTHORITY, 'http://localhost:4000'),
	oidcClientId: read('VITE_OIDC_CLIENT_ID', import.meta.env.VITE_OIDC_CLIENT_ID, 'pwa-fab'),
	oidcScope: import.meta.env.VITE_OIDC_SCOPE || 'openid profile email offline_access',
	apiBaseUrl: read('VITE_API_BASE_URL', import.meta.env.VITE_API_BASE_URL, 'http://localhost:4000'),
}
