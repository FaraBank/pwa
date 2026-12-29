import createCache from '@emotion/cache'
import { CacheProvider } from '@emotion/react'
import rtlPlugin from '@mui/stylis-plugin-rtl'
import CssBaseline from '@mui/material/CssBaseline'
import { createTheme, ThemeProvider } from '@mui/material/styles'
import { useMemo, type ReactNode } from 'react'
import { prefixer } from 'stylis'
import { useLanguage } from '../i18n/useLanguage'

// Emotion generates one class prefix per cache, so each direction needs its own.
const caches = {
	ltr: createCache({ key: 'mui' }),
	rtl: createCache({ key: 'muirtl', stylisPlugins: [prefixer, rtlPlugin] }),
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
	const { direction, mui } = useLanguage()

	const theme = useMemo(
		() =>
			createTheme(
				{
					direction,
					cssVariables: { colorSchemeSelector: 'class' },
					colorSchemes: {
						light: { palette: { primary: { main: '#0b5d57' }, background: { default: '#f5f7f7' } } },
						dark: { palette: { primary: { main: '#6cc5bc' } } },
					},
					shape: { borderRadius: 10 },
					typography: { fontFamily: '"Vazirmatn Variable", system-ui, sans-serif' },
				},
				mui,
			),
		[direction, mui],
	)

	return (
		<CacheProvider value={caches[direction]}>
			<ThemeProvider theme={theme}>
				<CssBaseline />
				{children}
			</ThemeProvider>
		</CacheProvider>
	)
}
