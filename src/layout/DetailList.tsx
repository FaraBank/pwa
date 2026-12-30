import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'

export function DetailList({ items }: { items: [label: string, value: string][] }) {
	return (
		<Box component="dl" sx={{ display: 'grid', gridTemplateColumns: 'auto 1fr', columnGap: 3, rowGap: 1, m: 0 }}>
			{items.map(([label, value]) => (
				<Box key={label} sx={{ display: 'contents' }}>
					<Typography component="dt" color="text.secondary">
						{label}
					</Typography>
					{/* bdi keeps emails and IDs readable inside right-to-left text. */}
					<Typography component="dd" sx={{ m: 0, overflowWrap: 'anywhere' }}>
						<bdi>{value}</bdi>
					</Typography>
				</Box>
			))}
		</Box>
	)
}
