import AddIcon from '@mui/icons-material/Add'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardActionArea from '@mui/material/CardActionArea'
import CardContent from '@mui/material/CardContent'
import CircularProgress from '@mui/material/CircularProgress'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import type { BankAccountPublicPortable, BankEnterprisePublicPortable, CurrencyPublicPortable } from '../api/gen/pub'
import { bankEnterprisesApi, currenciesApi } from '../api/publicClient'
import { useUser } from '../auth/authContext'
import { useLanguage } from '../i18n/useLanguage'
import { listBankAccounts } from './bankAccounts'
import { BankLogo } from './BankLogo'
import { formatMoney } from './currency'
import { formatIban } from './iban'
import { LoadFailed } from './LoadFailed'
import { useLoad } from './useLoad'

export function BankAccountsPage() {
	const { t } = useTranslation()
	const userId = useUser().profile.sub
	const load = useCallback(
		() =>
			Promise.all([
				listBankAccounts(userId),
				bankEnterprisesApi.listBankEnterprises(),
				currenciesApi.listCurrencies(),
			]),
		[userId],
	)
	const { state, retry } = useLoad(load)

	return (
		<Stack spacing={2}>
			<Stack direction="row" spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
				<Typography variant="h4" component="h1">
					{t('banks.title')}
				</Typography>
				<Button component={Link} to="/banks/new" variant="contained" startIcon={<AddIcon />}>
					{t('banks.add')}
				</Button>
			</Stack>

			{state.status === 'loading' && <CircularProgress aria-label={t('app.loading')} />}
			{state.status === 'failed' && <LoadFailed message={t('banks.loadFailed')} onRetry={retry} />}
			{state.status === 'ready' && (
				<Accounts {...state.data[0]} banks={state.data[1]} currencies={state.data[2]} onRetry={retry} />
			)}
		</Stack>
	)
}

interface AccountsProps {
	accounts: BankAccountPublicPortable[]
	failedCount: number
	banks: BankEnterprisePublicPortable[]
	currencies: CurrencyPublicPortable[]
	onRetry: () => void
}

function Accounts({ accounts, failedCount, banks, currencies, onRetry }: AccountsProps) {
	const { t } = useTranslation()

	return (
		<>
			{failedCount > 0 && <LoadFailed message={t('banks.someFailed')} onRetry={onRetry} />}
			{accounts.length === 0 && failedCount === 0 && (
				<Typography color="text.secondary">{t('banks.empty')}</Typography>
			)}
			<Grid container spacing={2}>
				{accounts.map((account) => (
					<Grid key={account.globalID} size={{ xs: 12, sm: 6, lg: 4 }}>
						<AccountCard
							account={account}
							bank={banks.find((bank) => bank.globalID === account.bankEnterpriseGlobalID)}
							currency={currencies.find((currency) => currency.key === account.currency)}
						/>
					</Grid>
				))}
			</Grid>
		</>
	)
}

interface AccountCardProps {
	account: BankAccountPublicPortable
	bank?: BankEnterprisePublicPortable
	currency?: CurrencyPublicPortable
}

function AccountCard({ account, bank, currency }: AccountCardProps) {
	const { direction, locale } = useLanguage()
	const currencyKey = account.currency ?? ''
	const bankName = bank?.name ?? ''

	return (
		<Card variant="outlined" sx={{ height: '100%' }}>
			<CardActionArea component={Link} to={`/banks/${account.globalID}`} sx={{ height: '100%' }}>
				<CardContent>
					<Stack direction="row" spacing={2} sx={{ alignItems: 'center', mb: 2 }}>
						<BankLogo bank={bank} size={40} />
						<Stack sx={{ minWidth: 0 }}>
							<Typography variant="h6" component="h2" noWrap>
								{account.helperName || bankName}
							</Typography>
							<Typography color="text.secondary" noWrap>
								{account.helperName ? bankName : account.holderName}
							</Typography>
						</Stack>
					</Stack>
					<Typography variant="body2" color="text.secondary" gutterBottom>
						<bdi dir="ltr">{formatIban(account.iban ?? '')}</bdi>
					</Typography>
					<Stack direction="row" spacing={1} sx={{ alignItems: 'baseline' }}>
						{currency?.flag && <span aria-hidden>{currency.flag}</span>}
						<Typography variant="h6" component="p">
							<bdi dir={direction}>
								{formatMoney(account.balanceSigned ?? 0, currencyKey, currency?.symbol, locale)}
							</bdi>
						</Typography>
						<Typography variant="body2" color="text.secondary">
							{currencyKey}
						</Typography>
					</Stack>
				</CardContent>
			</CardActionArea>
		</Card>
	)
}
