import { Navigate, Outlet, useLocation } from 'react-router'
import { LoadingScreen } from '../layout/LoadingScreen'
import { useAuth } from './authContext'

export function RequireAuth() {
	const { status, user } = useAuth()
	const { pathname, search, hash } = useLocation()

	if (status === 'loading') return <LoadingScreen />
	if (!user) return <Navigate to="/login" replace state={{ returnTo: pathname + search + hash }} />
	return <Outlet />
}
