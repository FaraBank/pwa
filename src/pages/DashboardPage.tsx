import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Grid from '@mui/material/Grid'
import Typography from '@mui/material/Typography'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUser } from '../auth/authContext'
import { refreshSession } from '../auth/session'
import { DetailList } from '../layout/DetailList'
import { useLanguage } from '../i18n/useLanguage'

export function DashboardPage() {
	const { t } = useTranslation()
	const { formatDate, formatNumber } = useLanguage()
	const user = useUser()
	const [today] = useState(() => new Date())
	const [renewing, setRenewing] = useState(false)
	const [failed, setFailed] = useState(false)

	const renew = async () => {
		setRenewing(true)
		setFailed(false)
		try {
			await refreshSession()
		} catch {
			setFailed(true)
		} finally {
			setRenewing(false)
		}
	}

	return (
		<>
			<Typography variant="h4" component="h1" gutterBottom>
				{t('dashboard.greeting', { name: user.profile.name ?? user.profile.sub })}
			</Typography>
			<Grid container spacing={2}>
				<Grid size={{ xs: 12, md: 6 }}>
					<Card variant="outlined" sx={{ height: '100%' }}>
						<CardContent>
							<Typography variant="h6" component="h2" gutterBottom>
								{t('dashboard.session')}
							</Typography>
							{user.expires_at && (
								<Typography>
									{t('dashboard.expiresAt', {
										time: formatDate(new Date(user.expires_at * 1000), { timeStyle: 'medium' }),
									})}
								</Typography>
							)}
							<Typography color="text.secondary">{t('dashboard.renewal')}</Typography>
							{failed && (
								<Alert severity="error" sx={{ mt: 2 }}>
									{t('dashboard.renewFailed')}
								</Alert>
							)}
						</CardContent>
						<CardActions>
							<Button loading={renewing} onClick={() => void renew()}>
								{t('dashboard.renewNow')}
							</Button>
						</CardActions>
					</Card>
				</Grid>
				<Grid size={{ xs: 12, md: 6 }}>
					<Card variant="outlined" sx={{ height: '100%' }}>
						<CardContent>
							<Typography variant="h6" component="h2" gutterBottom>
								{t('dashboard.formats')}
							</Typography>
							<DetailList
								items={[
									[t('dashboard.date'), formatDate(today)],
									[t('dashboard.number'), formatNumber(1234567.89)],
									[t('dashboard.currency'), formatNumber(1250000, { style: 'currency', currency: 'IRR' })],
								]}
							/>
						</CardContent>
					</Card>
				</Grid>
			</Grid>
		</>
	)
}
