import { act, cleanup, render, screen } from '@testing-library/react'
import Box from '@mui/material/Box'
import { afterEach, expect, test } from 'vitest'
import { AppThemeProvider } from '../theme/AppThemeProvider'
import i18n from '.'
import { languageCodes } from './languages'

afterEach(cleanup)

function keysOf(value: object, prefix = ''): string[] {
	return Object.entries(value).flatMap(([key, child]) =>
		typeof child === 'object' ? keysOf(child, `${prefix}${key}.`) : `${prefix}${key}`,
	)
}

test.each(languageCodes)('%s has the same strings as English', (code) => {
	const strings = (language: string) => keysOf(i18n.getResourceBundle(language, 'translation')).sort()
	expect(strings(code)).toEqual(strings('en'))
})

test('switching language flips the document and generated styles', async () => {
	render(
		<AppThemeProvider>
			<Box data-testid="box" sx={{ marginLeft: '7px' }} />
		</AppThemeProvider>,
	)
	await act(() => i18n.changeLanguage('en'))
	expect(document.documentElement.dir).toBe('ltr')
	expect(getComputedStyle(screen.getByTestId('box')).marginLeft).toBe('7px')

	await act(() => i18n.changeLanguage('fa'))
	expect(document.documentElement.dir).toBe('rtl')
	expect(document.documentElement.lang).toBe('fa')
	expect(getComputedStyle(screen.getByTestId('box')).marginRight).toBe('7px')
	expect(localStorage.getItem('language')).toBe('fa')
})
