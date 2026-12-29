export const ibanPattern = 'XX0000-0000-0000-0000-0000-0000'

const ibanLength = 26

/** The letters and digits of the text, in upper case, with Persian and Arabic digits as 0-9. */
function compact(text: string) {
	return text
		.replace(/[۰-۹٠-٩]/g, (digit) => String(digit.charCodeAt(0) & 0xf))
		.toUpperCase()
		.replace(/[^A-Z0-9]/g, '')
}

/** What fits an IBAN: two letters, then up to 24 digits. Finds a whole IBAN inside pasted text such as "IBAN: IR12…". */
function ibanCharacters(text: string) {
	const source = compact(text)
	const whole = /[A-Z]{2}\d{24}/.exec(source)
	if (whole) return whole[0]

	let result = ''
	for (const character of source) {
		const isLetter = character >= 'A'
		if (isLetter === result.length < 2) result += character
	}
	return result.slice(0, ibanLength)
}

/** Groups an IBAN, also a partly typed one, like ibanPattern. */
export function formatIban(text: string) {
	const characters = ibanCharacters(text)
	const rest = characters.slice(6).match(/.{1,4}/g) ?? []
	return [characters.slice(0, 6), ...rest].join('-')
}

/** Where the caret belongs in formatIban(text) when it was at `caret` in text. */
export function ibanCaret(text: string, caret: number) {
	return formatIban(text.slice(0, caret)).length
}

/** The IBAN as the API stores it, or null if it does not match the API's rule: two characters and 24 digits. */
export function parseIban(text: string): string | null {
	const iban = compact(text)
	return /^[A-Z]{2}\d{24}$/.test(iban) ? iban : null
}

const regions = new Intl.DisplayNames('en', { type: 'region', fallback: 'none' })

/** Flag of the country in the first two letters, or null if there is no such country. */
export function ibanFlag(text: string) {
	const country = compact(text).slice(0, 2)
	if (!/^[A-Z]{2}$/.test(country) || !regions.of(country)) return null
	return String.fromCodePoint(...[...country].map((letter) => 0x1f1a5 + letter.charCodeAt(0)))
}
