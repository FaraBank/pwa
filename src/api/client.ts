import { getActiveUser, refreshSession } from '../auth/session'
import { env } from '../config/env'
import { defaultLanguage, languages, toLanguageCode } from '../i18n/languages'

/** Key of this app in the API's client_versions table. The API refuses requests without a registered key. */
export const apiClient = 'PWA#1'

function send(path: string, init: RequestInit, accessToken: string | undefined) {
	const headers = new Headers(init.headers)
	// The API looks names up by the exact culture they are stored under, such as en-US. It finds nothing for just "en".
	const language = toLanguageCode(document.documentElement.lang) ?? defaultLanguage
	headers.set('Accept-Language', languages[language].locale)
	headers.set('api-client', apiClient)
	if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
	return fetch(env.apiBaseUrl + path, { ...init, headers })
}

/** Address for an <img> of a file path returned by the API. Images cannot send headers, so the key goes in the URL. */
export function fileUrl(path: string) {
	return `${env.apiBaseUrl}${path}?api-client=${encodeURIComponent(apiClient)}`
}

/** Calls the API with the current access token. On a 401 it refreshes once and retries. Does not throw on error statuses. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
	// Keeps the token from ever being sent to another host.
	if (!path.startsWith('/')) throw new Error('API paths must start with "/"')

	const user = await getActiveUser()
	let response = await send(path, init, user?.access_token)

	if (response.status === 401 && user) {
		const refreshed = await refreshSession()
		if (refreshed) response = await send(path, init, refreshed.access_token)
	}

	return response
}
