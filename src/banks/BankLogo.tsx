import AccountBalanceIcon from '@mui/icons-material/AccountBalance'
import Avatar from '@mui/material/Avatar'
import type { BankEnterprisePublicPortable } from '../api/gen/pub'
import { fileUrl } from '../api/client'

/** The bank's logo, or a bank icon if it has none or it cannot be loaded. */
export function BankLogo({ bank, size }: { bank?: BankEnterprisePublicPortable; size: number }) {
	if (!bank?.logo) return <AccountBalanceIcon color="action" sx={{ fontSize: size }} />
	return (
		<Avatar
			src={fileUrl(bank.logo)}
			alt=""
			variant="square"
			sx={{ width: size, height: size, bgcolor: 'transparent', color: 'action.active' }}
			slotProps={{ img: { style: { objectFit: 'contain' } } }}
		>
			<AccountBalanceIcon sx={{ fontSize: size }} />
		</Avatar>
	)
}
