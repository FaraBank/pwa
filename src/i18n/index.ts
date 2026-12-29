import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { defaultLanguage, languageCodes, languages, toLanguageCode } from './languages'
import ar from './locales/ar.json'
import en from './locales/en.json'
import fa from './locales/fa.json'

const storageKey = 'language'

function detectLanguage() {
	const candidates = [localStorage.getItem(storageKey), ...navigator.languages]
	return candidates.map(toLanguageCode).find(Boolean) ?? defaultLanguage
}

function applyToDocument(tag: string) {
	const code = toLanguageCode(tag) ?? defaultLanguage
	document.documentElement.lang = code
	document.documentElement.dir = languages[code].direction
}

i18n.on('languageChanged', (tag) => {
	localStorage.setItem(storageKey, tag)
	applyToDocument(tag)
})

const initialLanguage = detectLanguage()
applyToDocument(initialLanguage)

void i18n.use(initReactI18next).init({
	resources: { en: { translation: en }, fa: { translation: fa }, ar: { translation: ar } },
	lng: initialLanguage,
	fallbackLng: defaultLanguage,
	supportedLngs: languageCodes,
	interpolation: { escapeValue: false },
})

export default i18n
