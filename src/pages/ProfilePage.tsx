import OpenInNewIcon from '@mui/icons-material/OpenInNew'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { useUser } from '../auth/authContext'
import { env } from '../config/env'
import { DetailList } from '../layout/DetailList'

export function ProfilePage() {
	const { t } = useTranslation()
	const { profile } = useUser()

	return (
		<>
			<Typography variant="h4" component="h1" gutterBottom>
				{t('nav.profile')}
			</Typography>
			<Card variant="outlined">
				<CardContent>
					<DetailList
						items={[
							[t('profile.name'), profile.name ?? '—'],
							[t('profile.email'), profile.email ?? '—'],
							[t('profile.subject'), profile.sub],
						]}
					/>
				</CardContent>
				<CardActions>
					{/* Keycloak's account console, where users edit their details, password and sessions. */}
					<Button href={`${env.oidcAuthority}/account/`} target="_blank" rel="noopener" endIcon={<OpenInNewIcon />}>
						{t('profile.manage')}
					</Button>
				</CardActions>
			</Card>
		</>
	)
}
