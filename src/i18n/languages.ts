import type { Localization } from '@mui/material/locale'
import { arEG, enUS, faIR } from '@mui/material/locale'

interface Language {
	/** Name shown in the language menu, in the language itself. */
	label: string
	direction: 'ltr' | 'rtl'
	/** BCP 47 tag used for Intl number and date formatting. */
	locale: string
	mui: Localization
}

export const languages = {
	en: { label: 'English', direction: 'ltr', locale: 'en-US', mui: enUS },
	fa: { label: 'فارسی', direction: 'rtl', locale: 'fa-IR', mui: faIR },
	ar: { label: 'العربية', direction: 'rtl', locale: 'ar-EG', mui: arEG },
} satisfies Record<string, Language>

export type LanguageCode = keyof typeof languages

export const defaultLanguage: LanguageCode = 'en'
export const languageCodes = Object.keys(languages) as LanguageCode[]

/** Maps any BCP 47 tag ("fa-IR") to a supported language, if there is one. */
export function toLanguageCode(tag: string | null | undefined): LanguageCode | undefined {
	const base = tag?.toLowerCase().split('-')[0]
	return languageCodes.find((code) => code === base)
}
