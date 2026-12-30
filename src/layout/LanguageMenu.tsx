import TranslateIcon from '@mui/icons-material/Translate'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Tooltip from '@mui/material/Tooltip'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { languageCodes, languages, type LanguageCode } from '../i18n/languages'
import { useLanguage } from '../i18n/useLanguage'

export function LanguageMenu() {
	const { t, i18n } = useTranslation()
	const { code } = useLanguage()
	const [anchor, setAnchor] = useState<HTMLElement | null>(null)

	const select = (next: LanguageCode) => {
		setAnchor(null)
		void i18n.changeLanguage(next)
	}

	return (
		<>
			<Tooltip title={t('app.language')}>
				<IconButton
					color="inherit"
					aria-label={t('app.language')}
					aria-haspopup="menu"
					onClick={(event) => setAnchor(event.currentTarget)}
				>
					<TranslateIcon />
				</IconButton>
			</Tooltip>
			<Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
				{languageCodes.map((item) => (
					<MenuItem key={item} lang={item} selected={item === code} onClick={() => select(item)}>
						{languages[item].label}
					</MenuItem>
				))}
			</Menu>
		</>
	)
}
