import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../auth/authContext'
import { signIn } from '../auth/session'
import { ColorModeButton } from '../layout/ColorModeButton'
import { LanguageMenu } from '../layout/LanguageMenu'

export interface LoginState {
	returnTo?: string
	failed?: boolean
}

export function LoginPage() {
	const { t } = useTranslation()
	const { user } = useAuth()
	const state = useLocation().state as LoginState | null
	const [redirecting, setRedirecting] = useState(false)
	const [unreachable, setUnreachable] = useState(false)
	const returnTo = state?.returnTo ?? '/'

	if (user) return <Navigate to={returnTo} replace />

	const start = async () => {
		setRedirecting(true)
		setUnreachable(false)
		try {
			await signIn(returnTo)
		} catch {
			setUnreachable(true)
			setRedirecting(false)
		}
	}

	const error = unreachable ? t('auth.unreachable') : state?.failed ? t('auth.signInFailed') : null

	return (
		<Box component="main" sx={{ display: 'grid', placeItems: 'center', minHeight: '100dvh', p: 2 }}>
			<Paper variant="outlined" sx={{ width: '100%', maxWidth: 400, p: { xs: 3, sm: 4 } }}>
				<Stack spacing={3}>
					<Stack direction="row" sx={{ alignItems: 'center' }}>
						<Typography variant="h6" component="span" color="primary" sx={{ flexGrow: 1 }}>
							{t('app.name')}
						</Typography>
						<LanguageMenu />
						<ColorModeButton />
					</Stack>
					<div>
						<Typography variant="h4" component="h1" gutterBottom>
							{t('auth.welcome')}
						</Typography>
						<Typography color="text.secondary">{t('auth.prompt')}</Typography>
					</div>
					{error && <Alert severity="error">{error}</Alert>}
					<Button variant="contained" size="large" loading={redirecting} onClick={() => void start()}>
						{t('auth.signIn')}
					</Button>
				</Stack>
			</Paper>
		</Box>
	)
}
