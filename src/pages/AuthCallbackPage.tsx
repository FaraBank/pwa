import { useEffect } from 'react'
import { useNavigate } from 'react-router'
import { completeSignIn } from '../auth/session'
import { LoadingScreen } from '../layout/LoadingScreen'
import type { LoginState } from './LoginPage'

export function AuthCallbackPage() {
	const navigate = useNavigate()

	useEffect(() => {
		completeSignIn().then(
			(returnTo) => navigate(returnTo, { replace: true }),
			() => navigate('/login', { replace: true, state: { failed: true } satisfies LoginState }),
		)
	}, [navigate])

	return <LoadingScreen />
}
