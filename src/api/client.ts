import { getActiveUser, refreshSession } from '../auth/session'
import { env } from '../config/env'

export class ApiError extends Error {
	readonly status: number

	constructor(status: number) {
		super(`Request failed with status ${status}`)
		this.name = 'ApiError'
		this.status = status
	}
}

function send(path: string, init: RequestInit, accessToken: string | undefined) {
	const headers = new Headers(init.headers)
	headers.set('Accept-Language', document.documentElement.lang)
	if (accessToken) headers.set('Authorization', `Bearer ${accessToken}`)
	return fetch(env.apiBaseUrl + path, { ...init, headers })
}

/** Calls the API with the current access token. On a 401 it refreshes once and retries. */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
	// Keeps the token from ever being sent to another host.
	if (!path.startsWith('/')) throw new Error('API paths must start with "/"')

	const user = await getActiveUser()
	let response = await send(path, init, user?.access_token)

	if (response.status === 401 && user) {
		const refreshed = await refreshSession()
		if (refreshed) response = await send(path, init, refreshed.access_token)
	}

	if (!response.ok) throw new ApiError(response.status)
	return response
}
