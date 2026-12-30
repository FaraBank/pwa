import { ErrorResponse, User } from 'oidc-client-ts'
import { beforeEach, expect, test, vi } from 'vitest'
import { refreshSession, userManager } from '../auth/session'
import { apiFetch, fileUrl } from './client'
import { currenciesApi } from './publicClient'

function makeUser(access_token: string, expiresIn = 300) {
	return new User({
		access_token,
		refresh_token: 'refresh',
		token_type: 'Bearer',
		expires_at: Math.floor(Date.now() / 1000) + expiresIn,
		profile: { sub: 'u', iss: 'i', aud: 'a', exp: 0, iat: 0 },
	})
}

const fetchMock = vi.fn<(url: string, init: { headers: Headers }) => Promise<Response>>()

beforeEach(async () => {
	fetchMock.mockReset()
	fetchMock.mockImplementation(async (_url, { headers }) =>
		new Response(null, { status: headers.get('Authorization') === 'Bearer new' ? 200 : 401 }),
	)
	vi.stubGlobal('fetch', fetchMock)
	await userManager.storeUser(makeUser('old'))
})

function mockRefresh() {
	return vi.spyOn(userManager, 'signinSilent').mockImplementation(async () => {
		const user = makeUser('new')
		await userManager.storeUser(user)
		return user
	})
}

test('parallel 401s share one refresh and are retried', async () => {
	const refresh = mockRefresh()
	const responses = await Promise.all([apiFetch('/a'), apiFetch('/b'), apiFetch('/c')])
	expect(responses.every((response) => response.ok)).toBe(true)
	expect(refresh).toHaveBeenCalledTimes(1)
})

test('an expired token is refreshed before the request', async () => {
	await userManager.storeUser(makeUser('old', -10))
	mockRefresh()
	await apiFetch('/a')
	expect(fetchMock).toHaveBeenCalledTimes(1)
})

test('a refused refresh ends the session', async () => {
	vi.spyOn(userManager, 'signinSilent').mockRejectedValue(new ErrorResponse({ error: 'invalid_grant' }))
	expect((await apiFetch('/a')).status).toBe(401)
	expect(await userManager.getUser()).toBeNull()
})

test('a network failure during refresh keeps the session', async () => {
	vi.spyOn(userManager, 'signinSilent').mockRejectedValue(new TypeError('Failed to fetch'))
	await expect(refreshSession()).rejects.toThrow('Failed to fetch')
	expect(await userManager.getUser()).not.toBeNull()
})

test('absolute URLs are rejected so the token cannot leak', async () => {
	await expect(apiFetch('https://evil.test/')).rejects.toThrow()
	expect(fetchMock).not.toHaveBeenCalled()
})

test('the generated client calls the API with the session token', async () => {
	mockRefresh()
	fetchMock.mockImplementation(async (_url, { headers }) =>
		headers.get('Authorization') === 'Bearer new' ? Response.json([]) : new Response(null, { status: 401 }),
	)
	await expect(currenciesApi.listCurrencies()).resolves.toEqual([])
	expect(fetchMock.mock.lastCall?.[0]).toBe('http://api.test/v1/Public/Currencies')
	expect(fetchMock.mock.lastCall?.[1].headers.get('api-client')).toBe('PWA#1')
})

test('file addresses carry the client key', () => {
	expect(fileUrl('/v1/Public/Files/1')).toBe('http://api.test/v1/Public/Files/1?api-client=PWA%231')
})

test.each([
	['en', 'en-US'],
	['fa', 'fa-IR'],
])('language %s is sent as the culture %s', async (lang, culture) => {
	document.documentElement.lang = lang
	mockRefresh()
	await apiFetch('/a')
	expect(fetchMock.mock.lastCall?.[1].headers.get('Accept-Language')).toBe(culture)
})
