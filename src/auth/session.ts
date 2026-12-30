import { ErrorResponse, UserManager, WebStorageStateStore, type User } from 'oidc-client-ts'
import { env } from '../config/env'

interface SignInState {
	returnTo: string
}

const endpoints = `${env.oidcAuthority}/protocol/openid-connect`

export const userManager = new UserManager({
	authority: env.oidcAuthority,
	// Keycloak's fixed addresses. Without them the library downloads them first, so sign-in would not redirect at once.
	metadata: {
		issuer: env.oidcAuthority,
		authorization_endpoint: `${endpoints}/auth`,
		token_endpoint: `${endpoints}/token`,
		userinfo_endpoint: `${endpoints}/userinfo`,
		revocation_endpoint: `${endpoints}/revoke`,
		end_session_endpoint: `${endpoints}/logout`,
	},
	client_id: env.oidcClientId,
	scope: env.oidcScope,
	redirect_uri: `${window.location.origin}/auth/callback`,
	post_logout_redirect_uri: `${window.location.origin}/`,
	// Authorization code flow with PKCE; no client secret in the browser.
	response_type: 'code',
	loadUserInfo: true,
	// sessionStorage is per tab and cleared when the tab closes.
	userStore: new WebStorageStateStore({ store: window.sessionStorage }),
	stateStore: new WebStorageStateStore({ store: window.sessionStorage }),
	// AuthProvider renews through refreshSession() so that it never runs twice at once.
	automaticSilentRenew: false,
})

let pendingRefresh: Promise<User | null> | undefined

/**
 * Exchanges the refresh token for new tokens. Concurrent callers share one request, because
 * providers that rotate refresh tokens treat a second use of the same one as theft.
 * Resolves to null when the session is over; rejects when the provider could not be reached.
 */
export function refreshSession(): Promise<User | null> {
	pendingRefresh ??= runRefresh().finally(() => {
		pendingRefresh = undefined
	})
	return pendingRefresh
}

async function runRefresh() {
	const current = await userManager.getUser()
	if (current?.refresh_token) {
		try {
			return await userManager.signinSilent()
		} catch (error) {
			// Anything but a refusal by the provider may be temporary, so keep the session.
			if (!(error instanceof ErrorResponse)) throw error
		}
	}
	await userManager.removeUser()
	return null
}

/** The stored user with a usable access token, refreshed if it has expired. */
export async function getActiveUser(): Promise<User | null> {
	const user = await userManager.getUser()
	return user?.expired ? refreshSession() : user
}

export function signIn(returnTo = '/') {
	return userManager.signinRedirect({ state: { returnTo } satisfies SignInState })
}

let pendingCallback: Promise<string> | undefined

/** Completes sign-in and resolves to the path to open. The code is single-use, so this runs once per page load. */
export function completeSignIn(): Promise<string> {
	pendingCallback ??= userManager.signinRedirectCallback().then((user) => {
		const returnTo = (user.state as SignInState | undefined)?.returnTo
		return returnTo && /^\/(?![/\\])/.test(returnTo) ? returnTo : '/'
	})
	return pendingCallback
}

export async function signOut() {
	// Revocation is optional for providers; ending the session matters more.
	await userManager.revokeTokens().catch(() => undefined)
	await userManager.signoutRedirect().catch(() => userManager.removeUser())
}
