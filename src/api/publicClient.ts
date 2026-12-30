import { apiFetch } from './client'
import {
	BankAccountsVersion1PublicApi,
	BankEnterpriseVersion1PublicApi,
	Configuration,
	CurrenciesVersion1PublicApi,
	CurrentVersion1PublicApi,
	FileVersion1PublicApi,
	TransactionVersion1PublicApi,
} from './gen/pub'

const configuration = new Configuration({
	// apiFetch adds the API address and the access token.
	basePath: '',
	fetchApi: (path, init) => apiFetch(path as string, init),
})

export const bankAccountsApi = new BankAccountsVersion1PublicApi(configuration)
export const bankEnterprisesApi = new BankEnterpriseVersion1PublicApi(configuration)
export const currenciesApi = new CurrenciesVersion1PublicApi(configuration)
export const currentApi = new CurrentVersion1PublicApi(configuration)
export const filesApi = new FileVersion1PublicApi(configuration)
export const transactionsApi = new TransactionVersion1PublicApi(configuration)
