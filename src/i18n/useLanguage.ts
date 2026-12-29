import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { defaultLanguage, languages, toLanguageCode } from './languages'

/** Current language, its settings, and formatters for its locale. */
export function useLanguage() {
	const { i18n } = useTranslation()
	const code = toLanguageCode(i18n.resolvedLanguage) ?? defaultLanguage

	return useMemo(() => {
		const language = languages[code]
		return {
			...language,
			code,
			formatNumber: (value: number, options?: Intl.NumberFormatOptions) =>
				new Intl.NumberFormat(language.locale, options).format(value),
			formatDate: (value: Date, options: Intl.DateTimeFormatOptions = { dateStyle: 'long' }) =>
				new Intl.DateTimeFormat(language.locale, options).format(value),
		}
	}, [code])
}
