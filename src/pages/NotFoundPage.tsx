import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

export function NotFoundPage() {
	const { t } = useTranslation()
	return (
		<Stack component="main" spacing={2} sx={{ alignItems: 'center', justifyContent: 'center', minHeight: '100dvh' }}>
			<Typography variant="h4" component="h1">
				{t('notFound.title')}
			</Typography>
			<Button component={Link} to="/" variant="contained">
				{t('notFound.back')}
			</Button>
		</Stack>
	)
}
