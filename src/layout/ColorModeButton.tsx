import DarkModeIcon from '@mui/icons-material/DarkMode'
import LightModeIcon from '@mui/icons-material/LightMode'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { useColorScheme } from '@mui/material/styles'
import { useTranslation } from 'react-i18next'

export function ColorModeButton() {
	const { t } = useTranslation()
	const { mode, systemMode, setMode } = useColorScheme()
	const isDark = (mode === 'system' ? systemMode : mode) === 'dark'
	const label = t(isDark ? 'app.lightMode' : 'app.darkMode')

	return (
		<Tooltip title={label}>
			<IconButton color="inherit" aria-label={label} onClick={() => setMode(isDark ? 'light' : 'dark')}>
				{isDark ? <LightModeIcon /> : <DarkModeIcon />}
			</IconButton>
		</Tooltip>
	)
}
