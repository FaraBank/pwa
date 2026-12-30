import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import { useTranslation } from 'react-i18next'

export function LoadFailed({ message, onRetry }: { message: string; onRetry: () => void }) {
	const { t } = useTranslation()
	return (
		<Alert
			severity="error"
			action={
				<Button color="inherit" size="small" onClick={onRetry}>
					{t('banks.retry')}
				</Button>
			}
		>
			{message}
		</Alert>
	)
}
