import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { User } from 'oidc-client-ts'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import type { BankAccountPublicInput } from '../api/gen/pub'
import { AuthContext } from '../auth/authContext'
import i18n from '../i18n'
import { BankAccountFormPage } from './BankAccountFormPage'
import { BankAccountsPage } from './BankAccountsPage'
import { currencyLabel, formatMoney } from './currency'
import { formatIban, ibanCaret, ibanFlag, parseIban } from './iban'

const iban = 'IR123456789012345678901234'
const user = new User({
	access_token: 'a',
	token_type: 'Bearer',
	profile: { sub: 'user-1', iss: 'i', aud: 'a', exp: 0, iat: 0 },
})
const rial = { globalID: 'c-1', key: 'IRR', name: 'Rial', flag: '🇮🇷', symbol: '﷼', orderIndex: 1 }
let saved: Map<string, BankAccountPublicInput>
let saveStatus: number

beforeEach(async () => {
	await i18n.changeLanguage('en')
	localStorage.removeItem('bankAccounts:user-1')
	saved = new Map()
	saveStatus = 200
	vi.stubGlobal('fetch', async (url: string, init: RequestInit) => {
		const path = new URL(url).pathname.replace('/v1/Public/', '')
		if (path === 'BankEnterprises') return Response.json([{ globalID: 'bank-1', name: 'Test Bank', orderIndex: 1 }])
		if (path === 'Currencies') {
			const isPersian = new Headers(init.headers).get('Accept-Language') === 'fa-IR'
			return Response.json([{ ...rial, name: isPersian ? 'ریال ایران' : rial.name }])
		}
		if (init.method === 'POST') {
			if (saveStatus !== 200) return new Response(null, { status: saveStatus })
			const input = JSON.parse(init.body as string) as BankAccountPublicInput
			const account = { ...input, globalID: input.globalID ?? `account-${saved.size + 1}`, balanceSigned: 0 }
			saved.set(account.globalID, account)
			return Response.json(account)
		}
		const account = saved.get(path.split('/')[1])
		return account ? Response.json(account) : new Response(null, { status: 403 })
	})
})
afterEach(cleanup)

function open(path: string) {
	render(
		<AuthContext value={{ status: 'ready', user }}>
			<MemoryRouter initialEntries={[path]}>
				<Routes>
					<Route path="/banks" element={<BankAccountsPage />} />
					<Route path="/banks/new" element={<BankAccountFormPage />} />
					<Route path="/banks/:globalId" element={<BankAccountFormPage />} />
				</Routes>
			</MemoryRouter>
		</AuthContext>,
	)
}

const type = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

async function choose(label: RegExp, option: RegExp) {
	fireEvent.mouseDown(await screen.findByRole('combobox', { name: label }))
	fireEvent.click(await screen.findByRole('option', { name: option }))
}

async function fillIn() {
	await choose(/^Bank/, /Test Bank/)
	await choose(/^Currency/, /Rial/)
	type(/^IBAN/, formatIban(iban))
	click('Optional details')
	type(/^Account name/, 'Savings')
	type(/^Account number/, '42')
}

test('a new account is created, listed and updated without losing other fields', async () => {
	open('/banks/new')
	await fillIn()
	click('Submit')

	const card = await screen.findByRole('link', { name: /Savings/ })
	expect(card.textContent).toContain('🇮🇷')
	expect(card.textContent).toContain('﷼')
	fireEvent.click(card)
	expect(saved.get('account-1')).toMatchObject({ iban, currency: 'IRR', bankEnterpriseGlobalID: 'bank-1', number: '42' })

	expect(await screen.findByDisplayValue('Savings')).toBeTruthy()
	type(/^Account name/, 'Holidays')
	click('Submit')

	expect(await screen.findByRole('link', { name: /Holidays/ })).toBeTruthy()
	expect([...saved.values()]).toMatchObject([{ globalID: 'account-1', helperName: 'Holidays', iban, number: '42' }])
})

test('missing and invalid fields are reported and nothing is sent', async () => {
	open('/banks/new')
	await screen.findByLabelText(/^IBAN/)
	type(/^IBAN/, 'IR12')
	click('Submit')
	expect(screen.getByText('Please select a bank')).toBeTruthy()
	expect(screen.getByText('Please select a currency')).toBeTruthy()
	expect(screen.getByText('Please enter a valid IBAN')).toBeTruthy()
	expect(saved.size).toBe(0)
})

test('a rejected account keeps the form open with a message', async () => {
	saveStatus = 400
	open('/banks/new')
	await fillIn()
	click('Submit')
	await waitFor(() => expect(screen.getByRole('alert').textContent).toContain('was not accepted'))
	expect(screen.getByDisplayValue('Savings')).toBeTruthy()
})

test('an account that cannot be loaded is reported', async () => {
	localStorage.setItem('bankAccounts:user-1', '["gone"]')
	open('/banks')
	expect(await screen.findByText('Some bank accounts could not be loaded.')).toBeTruthy()
})

test('IBANs accept spaces, lower case and Persian digits', () => {
	expect(parseIban('ir12 3456-7890 1234 5678 9012 34')).toBe(iban)
	expect(parseIban('IR۱۲۳۴۵۶۷۸۹۰۱۲۳۴۵۶۷۸۹۰۱۲۳۴')).toBe(iban)
	expect(parseIban('IR12345678901234567890123')).toBeNull()
})

test('money and currency names use the symbol from the API', () => {
	const plain = (text: string) => text.replace(/[\u2068\u2069]/g, '')
	expect(plain(formatMoney(-1250.5, 'USD', '$', 'en-US'))).toBe('-$1,250.50')
	expect(plain(formatMoney(5, 'EUR', undefined, 'en-US'))).toBe('€5.00')
	expect(plain(currencyLabel(rial))).toBe('﷼ IRR Rial')
	expect(plain(currencyLabel({ flag: '🇦🇪', name: 'Dirham', key: 'AED', symbol: 'AED' }))).toBe('AED Dirham')
})

test('an IBAN the user already has is refused instead of overwriting that account', async () => {
	saved.set('account-1', { globalID: 'account-1', bankEnterpriseGlobalID: 'bank-1', iban, helperName: 'Salary' })
	localStorage.setItem('bankAccounts:user-1', '["account-1"]')
	open('/banks/new')
	await fillIn()
	click('Submit')
	expect(screen.getByText('There is already a bank account with this IBAN')).toBeTruthy()
	expect(saved.get('account-1')?.helperName).toBe('Salary')
})

test('an IBAN is grouped while typing and found in pasted text', () => {
	expect(formatIban('ir1234')).toBe('IR1234')
	expect(formatIban('ir12345')).toBe('IR1234-5')
	expect(formatIban('1IR1x2')).toBe('IR12')
	expect(formatIban(`IBAN: ${iban}`)).toBe('IR1234-5678-9012-3456-7890-1234')
	expect(ibanCaret('IR1234-5', 8)).toBe(8)
	expect(ibanCaret('IR12349-5', 7)).toBe(8)
	expect(ibanFlag('IR1')).toBe('🇮🇷')
	expect(ibanFlag('XQ')).toBeNull()
})

test('switching the language translates the currencies and keeps the form', async () => {
	open('/banks/new')
	await fillIn()
	expect(screen.getByDisplayValue(/Rial/)).toBeTruthy()

	await act(() => i18n.changeLanguage('fa'))

	expect(await screen.findByDisplayValue(/ریال ایران/)).toBeTruthy()
	expect(screen.getByDisplayValue('Test Bank')).toBeTruthy()
	expect(screen.getByDisplayValue(formatIban(iban)).getAttribute('dir')).toBe('ltr')
	expect(screen.getByDisplayValue('42').getAttribute('dir')).toBe('ltr')
	expect(screen.getByDisplayValue('Savings')).toBeTruthy()
})
