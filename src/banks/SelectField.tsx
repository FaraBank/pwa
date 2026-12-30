import Autocomplete from '@mui/material/Autocomplete'
import InputAdornment from '@mui/material/InputAdornment'
import ListItemIcon from '@mui/material/ListItemIcon'
import ListItemText from '@mui/material/ListItemText'
import TextField from '@mui/material/TextField'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

export interface SelectOption {
	key: string
	text: string
	secondary?: string
	icon?: ReactNode
}

interface SelectFieldProps {
	label: string
	/** Shown while nothing is selected, and for options without an icon. */
	icon: ReactNode
	options: SelectOption[]
	selectedKey: string | undefined
	onSelect: (key: string | undefined) => void
	error?: string
}

/** A drop-down list with icons that can be searched by typing. */
export function SelectField({ label, icon, options, selectedKey, onSelect, error }: SelectFieldProps) {
	const { t } = useTranslation()
	const selected = options.find((option) => option.key === selectedKey) ?? null

	return (
		<Autocomplete
			autoHighlight
			options={options}
			value={selected}
			onChange={(_event, option) => onSelect(option?.key)}
			getOptionKey={(option) => option.key}
			getOptionLabel={(option) => option.text}
			isOptionEqualToValue={(option, value) => option.key === value.key}
			filterOptions={(all, { inputValue }) => {
				const needle = inputValue.trim().toLowerCase()
				return all.filter(({ text, secondary }) => `${text} ${secondary ?? ''}`.toLowerCase().includes(needle))
			}}
			noOptionsText={t('banks.noMatch')}
			renderOption={({ key, ...props }, option) => (
				<li key={key} {...props}>
					<ListItemIcon sx={{ minWidth: 40 }}>{option.icon ?? icon}</ListItemIcon>
					<ListItemText primary={option.text} secondary={option.secondary} />
				</li>
			)}
			renderInput={(params) => (
				<TextField
					{...params}
					required
					label={label}
					error={Boolean(error)}
					helperText={error}
					slotProps={{
						...params.slotProps,
						input: {
							...params.slotProps.input,
							startAdornment: (
								// Lines the icon up with those of the other fields.
								<InputAdornment position="start" sx={{ pl: '5px' }}>
									{selected?.icon ?? icon}
								</InputAdornment>
							),
						},
					}}
				/>
			)}
		/>
	)
}
