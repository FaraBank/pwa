import type { CurrencyPublicPortable } from '../api/gen/pub'

/** Keeps a right-to-left symbol such as ﷼ from reordering the text around it. */
const isolate = (text: string) => `\u2068${text}\u2069`

/** For example "$ USD US Dollar". Many currencies share a symbol, so the key is always shown. */
export function currencyLabel({ name, key, symbol }: CurrencyPublicPortable) {
	return [symbol && symbol !== key && isolate(symbol), key, name].filter(Boolean).join(' ')
}

/** Formats by the rules of the language, but with the symbol from the API. */
export function formatMoney(value: number, key: string, symbol: string | null | undefined, locale: string) {
	if (!/^[A-Z]{3}$/i.test(key)) return `${new Intl.NumberFormat(locale).format(value)} ${symbol || key}`.trim()
	return new Intl.NumberFormat(locale, { style: 'currency', currency: key })
		.formatToParts(value)
		.map((part) => (part.type === 'currency' && symbol ? isolate(symbol) : part.value))
		.join('')
}
