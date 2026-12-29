interface RuntimeConfig {
	FAB_AUTH_REALM_URL: string
	FAB_API_URL: string
}

declare global {
	interface Window {
		/** Set by /config.js: docker/runtime-config.sh in the container, vite.config.ts in development. */
		__APP_CONFIG__?: Partial<RuntimeConfig>
	}
}

function readUrl(name: keyof RuntimeConfig) {
	const value = window.__APP_CONFIG__?.[name]
	if (!value) throw new Error(`Missing setting ${name}`)
	return value.replace(/\/+$/, '')
}

export const env = {
	oidcAuthority: readUrl('FAB_AUTH_REALM_URL'),
	oidcClientId: 'PWA',
	// Keycloak issues refresh tokens without offline_access, which would create sessions that outlive sign-out.
	oidcScope: 'openid profile email',
	apiBaseUrl: readUrl('FAB_API_URL'),
}
