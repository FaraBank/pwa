import BadgeIcon from '@mui/icons-material/Badge'
import CommentIcon from '@mui/icons-material/Comment'
import CurrencyExchangeIcon from '@mui/icons-material/CurrencyExchange'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import MoneyIcon from '@mui/icons-material/Money'
import PersonIcon from '@mui/icons-material/Person'
import TagIcon from '@mui/icons-material/Tag'
import Accordion from '@mui/material/Accordion'
import AccordionDetails from '@mui/material/AccordionDetails'
import AccordionSummary from '@mui/material/AccordionSummary'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import { useCallback, useState, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router'
import {
	ResponseError,
	type BankAccountPublicPortable,
	type BankEnterprisePublicPortable,
	type CurrencyPublicPortable,
} from '../api/gen/pub'
import { bankAccountsApi, bankEnterprisesApi, currenciesApi } from '../api/publicClient'
import { useUser } from '../auth/authContext'
import { useLanguage } from '../i18n/useLanguage'
import { listBankAccounts, saveBankAccount } from './bankAccounts'
import { BankLogo } from './BankLogo'
import { currencyLabel, formatMoney } from './currency'
import { formatIban, parseIban } from './iban'
import { IbanField } from './IbanField'
import { LoadFailed } from './LoadFailed'
import { SelectField } from './SelectField'
import { useLoad } from './useLoad'

const byOrder = (a: { orderIndex?: number }, b: { orderIndex?: number }) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0)

export function BankAccountFormPage() {
	const { t } = useTranslation()
	const { code } = useLanguage()
	const { globalId } = useParams()
	const userId = useUser().profile.sub
	const load = useCallback(async () => {
		const [banks, currencies, { accounts }, account] = await Promise.all([
			bankEnterprisesApi.listBankEnterprises(),
			currenciesApi.listCurrencies(),
			listBankAccounts(userId),
			globalId ? bankAccountsApi.getBankAccountByGlobalId({ globalId }) : undefined,
		])
		return { banks: banks.toSorted(byOrder), currencies: currencies.toSorted(byOrder), accounts, account }
	}, [globalId, userId])
	// The API returns the currency names in the current language.
	const { state, retry } = useLoad(load, code)

	return (
		<Stack spacing={3} sx={{ maxWidth: 600 }}>
			<Typography variant="h4" component="h1">
				{t(globalId ? 'banks.edit' : 'banks.add')}
			</Typography>
			{state.status === 'loading' && <CircularProgress aria-label={t('app.loading')} />}
			{state.status === 'failed' && <LoadFailed message={t('banks.loadFailed')} onRetry={retry} />}
			{state.status === 'ready' && <BankAccountForm {...state.data} />}
		</Stack>
	)
}

interface FormProps {
	banks: BankEnterprisePublicPortable[]
	currencies: CurrencyPublicPortable[]
	/** The user's known accounts, to find an IBAN that is already in use. */
	accounts: BankAccountPublicPortable[]
	account?: BankAccountPublicPortable
}

// Limits are from FieldLengths in the API. Numbers are written left to right in every language.
const optionalFields = [
	{ name: 'helperName', maxLength: 256, icon: <MoneyIcon />, placeholder: 'banks.helperNamePlaceholder' },
	{ name: 'number', maxLength: 32, icon: <TagIcon />, dir: 'ltr' },
	{ name: 'holderName', maxLength: 256, icon: <PersonIcon />, placeholder: 'banks.holderNamePlaceholder' },
	{ name: 'customerID', maxLength: 32, icon: <BadgeIcon />, dir: 'ltr' },
	{ name: 'comment', maxLength: 1024, icon: <CommentIcon /> },
] as const

type OptionalField = (typeof optionalFields)[number]['name']

/** Follows the bank account form of the mobile apps (kmp-fab and maui-fab). */
function BankAccountForm({ banks, currencies, accounts, account }: FormProps) {
	const { t } = useTranslation()
	const { locale } = useLanguage()
	const navigate = useNavigate()
	const userId = useUser().profile.sub

	const [bankId, setBankId] = useState(account?.bankEnterpriseGlobalID)
	const [currencyKey, setCurrencyKey] = useState(account?.currency ?? undefined)
	const [iban, setIban] = useState(formatIban(account?.iban ?? ''))
	const [ibanTouched, setIbanTouched] = useState(false)
	const [texts, setTexts] = useState(
		() =>
			Object.fromEntries(optionalFields.map(({ name }) => [name, account?.[name] ?? ''])) as Record<
				OptionalField,
				string
			>,
	)
	const [submitted, setSubmitted] = useState(false)
	const [saving, setSaving] = useState(false)
	const [error, setError] = useState<'banks.rejected' | 'banks.saveFailed' | null>(null)

	const currency = currencies.find((item) => item.key === currencyKey)
	const validIban = parseIban(iban)
	// For an IBAN that is in use, the API would overwrite that account instead of creating one.
	const ibanInUse = accounts.some((item) => item.iban === validIban && item.globalID !== account?.globalID)
	const ibanError = !iban
		? t('banks.ibanRequired')
		: !validIban
			? t('banks.ibanInvalid')
			: ibanInUse
				? t('banks.ibanInUse')
				: undefined

	const submit = async (event: SubmitEvent) => {
		event.preventDefault()
		setSubmitted(true)
		setError(null)
		if (!bankId || !currencyKey || !validIban || ibanInUse) return

		setSaving(true)
		try {
			await saveBankAccount(userId, {
				globalID: account?.globalID,
				bankEnterpriseGlobalID: bankId,
				currency: currencyKey,
				iban: validIban,
				...Object.fromEntries(optionalFields.map(({ name }) => [name, texts[name].trim() || null])),
			})
			await navigate('/banks')
		} catch (failure) {
			const rejected = failure instanceof ResponseError && failure.response.status === 400
			setError(rejected ? 'banks.rejected' : 'banks.saveFailed')
			setSaving(false)
		}
	}

	return (
		<Stack component="form" noValidate spacing={2} onSubmit={(event) => void submit(event)}>
			<SelectField
				label={t('banks.bank')}
				icon={<BankLogo size={24} />}
				options={banks.map((bank) => ({
					key: bank.globalID ?? '',
					text: bank.name || bank.bic || '',
					secondary: bank.bic ?? undefined,
					icon: <BankLogo bank={bank} size={24} />,
				}))}
				selectedKey={bankId}
				onSelect={setBankId}
				error={submitted && !bankId ? t('banks.bankRequired') : undefined}
			/>
			<IbanField
				value={iban}
				onChange={setIban}
				onBlur={() => setIbanTouched(true)}
				error={submitted || ibanTouched ? ibanError : undefined}
			/>
			<SelectField
				label={t('banks.currency')}
				icon={<CurrencyExchangeIcon />}
				options={currencies.map((item) => ({
					key: item.key ?? '',
					text: currencyLabel(item),
					icon: item.flag ? <span aria-hidden>{item.flag}</span> : undefined,
				}))}
				selectedKey={currencyKey}
				onSelect={setCurrencyKey}
				error={submitted && !currencyKey ? t('banks.currencyRequired') : undefined}
			/>
			<Accordion disableGutters variant="outlined" sx={{ '&::before': { display: 'none' } }}>
				<AccordionSummary expandIcon={<ExpandMoreIcon />}>{t('banks.optionalDetails')}</AccordionSummary>
				<AccordionDetails>
					<Stack spacing={2}>
						{optionalFields.map(({ name, maxLength, icon, ...field }) => (
							<TextField
								key={name}
								fullWidth
								multiline={name === 'comment'}
								label={t(`banks.${name}`)}
								placeholder={'placeholder' in field ? t(field.placeholder) : undefined}
								value={texts[name]}
								onChange={(event) => setTexts((current) => ({ ...current, [name]: event.target.value }))}
								slotProps={{
									input: { startAdornment: <InputAdornment position="start">{icon}</InputAdornment> },
									htmlInput: { maxLength, dir: 'dir' in field ? field.dir : undefined },
								}}
							/>
						))}
						{/* The API does not accept a balance, so it can only be shown. */}
						{account && (
							<TextField
								fullWidth
								disabled
								label={t('banks.balance')}
								value={formatMoney(
									account.balanceSigned ?? 0,
									account.currency ?? '',
									currency?.key === account.currency ? currency?.symbol : undefined,
									locale,
								)}
							/>
						)}
					</Stack>
				</AccordionDetails>
			</Accordion>
			{error && <Alert severity="error">{t(error)}</Alert>}
			<Button type="submit" variant="contained" loading={saving} sx={{ alignSelf: 'center' }}>
				{t('banks.submit')}
			</Button>
		</Stack>
	)
}
