import { useEffect, useState, type ReactNode } from 'react'
import { AuthContext, type AuthState } from './authContext'
import { getActiveUser, refreshSession, userManager } from './session'

const retryDelay = 30_000

export function AuthProvider({ children }: { children: ReactNode }) {
	const [auth, setAuth] = useState<AuthState>({ status: 'loading', user: null })

	useEffect(() => {
		let active = true
		const { events } = userManager
		const unsubscribe = [
			events.addUserLoaded((user) => setAuth({ status: 'ready', user })),
			events.addUserUnloaded(() => setAuth({ status: 'ready', user: null })),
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

	const { user } = auth
	useEffect(() => {
		if (!user?.refresh_token || user.expires_in === undefined) return

		let active = true
		let timer: ReturnType<typeof setTimeout>
		const renew = () => {
			// Success loads a new user, which restarts this effect.
			refreshSession().catch(() => {
				if (active) timer = setTimeout(renew, retryDelay)
			})
		}
		// A minute before expiry, or halfway for tokens that live less than two minutes.
		const remaining = user.expires_in * 1000
		timer = setTimeout(renew, Math.max(remaining - 60_000, remaining / 2, 0))
		return () => {
			active = false
			clearTimeout(timer)
		}
	}, [user])

	return <AuthContext value={auth}>{children}</AuthContext>
}
