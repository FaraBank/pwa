import type { User } from 'oidc-client-ts'
import { createContext, useContext } from 'react'

export interface AuthState {
	status: 'loading' | 'ready'
	user: User | null
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth() {
	const auth = useContext(AuthContext)
	if (!auth) throw new Error('useAuth must be used inside AuthProvider')
	return auth
}

/** For pages behind RequireAuth, where a user is guaranteed. */
export function useUser() {
	const { user } = useAuth()
	if (!user) throw new Error('useUser must be used behind RequireAuth')
	return user
}
