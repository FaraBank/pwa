import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext, type AuthState } from './authContext'
import { getActiveUser, refreshSession, userManager } from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
	const [auth, setAuth] = useState<AuthState>({ status: 'loading', user: null })

	useEffect(() => {
		let active = true
		const { events } = userManager
		const unsubscribe = [
			events.addUserLoaded((user) => setAuth({ status: 'ready', user })),
			events.addUserUnloaded(() => setAuth({ status: 'ready', user: null })),
			// A failure here is retried by the next API call or by the expired handler.
			events.addAccessTokenExpiring(() => void refreshSession().catch(() => undefined)),
			events.addAccessTokenExpired(() => void refreshSession().catch(() => undefined)),
		]

		getActiveUser()
			.catch(() => null)
			.then((user) => {
				if (active) setAuth({ status: 'ready', user })
			})

		return () => {
			active = false
			unsubscribe.forEach((stop) => stop())
		}
	}, [])

	return <AuthContext value={auth}>{children}</AuthContext>
}
