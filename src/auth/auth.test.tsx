import { act, cleanup, render } from '@testing-library/react'
import { User } from 'oidc-client-ts'
import { afterEach, expect, test, vi } from 'vitest'
import { AuthProvider } from './AuthProvider'
import { userManager } from './session'

afterEach(() => {
	cleanup()
	vi.useRealTimers()
})

test('sign-in knows where to redirect without calling Keycloak first', async () => {
	const fetchMock = vi.fn()
	vi.stubGlobal('fetch', fetchMock)
	await expect(userManager.metadataService.getAuthorizationEndpoint()).resolves.toBe(
		'http://idp.test/protocol/openid-connect/auth',
	)
	expect(fetchMock).not.toHaveBeenCalled()
})

test('renewal starts before expiry and retries slowly while Keycloak is unreachable', async () => {
	vi.useFakeTimers()
	const refresh = vi.spyOn(userManager, 'signinSilent').mockRejectedValue(new TypeError('Failed to fetch'))
	await userManager.storeUser(
		new User({
			access_token: 'a',
			refresh_token: 'r',
			token_type: 'Bearer',
			expires_at: Math.floor(Date.now() / 1000) + 300,
			profile: { sub: 'u', iss: 'i', aud: 'a', exp: 0, iat: 0 },
		}),
	)
	render(<AuthProvider>app</AuthProvider>)
	await act(() => vi.advanceTimersByTimeAsync(0))

	await act(() => vi.advanceTimersByTimeAsync(230_000))
	expect(refresh).not.toHaveBeenCalled()
	await act(() => vi.advanceTimersByTimeAsync(15_000))
	expect(refresh).toHaveBeenCalledTimes(1)
	await act(() => vi.advanceTimersByTimeAsync(300_000))
	expect(refresh).toHaveBeenCalledTimes(11)
})
