import type { BankAccountPublicInput, BankAccountPublicPortable } from '../api/gen/pub'
import { bankAccountsApi } from '../api/publicClient'

// The public API cannot list a user's accounts, only return one by ID. Until it can, this browser remembers the IDs of
// the accounts saved in it. Accounts saved on other devices do not appear.
const storageKey = (userId: string) => `bankAccounts:${userId}`

function readIds(userId: string): string[] {
	try {
		const ids: unknown = JSON.parse(localStorage.getItem(storageKey(userId)) ?? '[]')
		return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []
	} catch {
		return []
	}
}

export interface BankAccountList {
	accounts: BankAccountPublicPortable[]
	failedCount: number
}

export async function listBankAccounts(userId: string): Promise<BankAccountList> {
	const results = await Promise.allSettled(
		readIds(userId).map((globalId) => bankAccountsApi.getBankAccountByGlobalId({ globalId })),
	)
	const accounts = results.filter((result) => result.status === 'fulfilled').map((result) => result.value)
	return { accounts, failedCount: results.length - accounts.length }
}

/** Creates the account, or updates it when globalID is set. The API replaces every field, so pass all of them. */
export async function saveBankAccount(userId: string, input: BankAccountPublicInput) {
	const account = await bankAccountsApi.persistBankAccount({ bankAccountPublicInput: input })
	// For an IBAN the user already has, the API updates that account and returns its ID.
	if (account.globalID) {
		localStorage.setItem(storageKey(userId), JSON.stringify([...new Set([...readIds(userId), account.globalID])]))
	}
	return account
}
