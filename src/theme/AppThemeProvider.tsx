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

/** From the FaraBank logo (gfx-fab, Logo/Purple/farabank-logo.svg). */
const logo = { magenta: '#d51889', darkMagenta: '#982169', lightGrey: '#f1f0f0' }

export function AppThemeProvider({ children }: { children: ReactNode }) {
	const { direction, mui } = useLanguage()

	const theme = useMemo(
		() =>
			createTheme(
				{
					direction,
					cssVariables: { colorSchemeSelector: 'class' },
					colorSchemes: {
						light: {
							palette: {
								primary: { main: logo.darkMagenta },
								secondary: { main: logo.magenta },
								background: { default: logo.lightGrey },
							},
						},
						// Tints of the logo colors: the originals are too dark to read on a dark background.
						dark: { palette: { primary: { main: '#f272b6' }, secondary: { main: '#d3a3b9' } } },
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
