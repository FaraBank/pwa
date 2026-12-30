import TagIcon from '@mui/icons-material/Tag'
import InputAdornment from '@mui/material/InputAdornment'
import TextField from '@mui/material/TextField'
import { useLayoutEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatIban, ibanCaret, ibanFlag, ibanPattern } from './iban'

interface IbanFieldProps {
	value: string
	onChange: (value: string) => void
	onBlur: () => void
	error?: string
}

/** Groups the IBAN while typing and shows the flag of its country. */
export function IbanField({ value, onChange, onBlur, error }: IbanFieldProps) {
	const { t } = useTranslation()
	const input = useRef<HTMLInputElement>(null)
	// A new object for every edit, so the caret is also restored when the edit did not change the value.
	const [caret, setCaret] = useState<{ position: number } | null>(null)

	useLayoutEffect(() => {
		if (caret) input.current?.setSelectionRange(caret.position, caret.position)
	}, [caret])

	return (
		<TextField
			fullWidth
			required
			label={t('banks.iban')}
			placeholder={ibanPattern}
			value={value}
			onChange={({ target }) => {
				setCaret({ position: ibanCaret(target.value, target.selectionStart ?? target.value.length) })
				onChange(formatIban(target.value))
			}}
			onBlur={onBlur}
			error={Boolean(error)}
			helperText={error}
			inputRef={input}
			slotProps={{
				input: {
					startAdornment: <InputAdornment position="start">{ibanFlag(value) ?? <TagIcon />}</InputAdornment>,
				},
				htmlInput: {
					dir: 'ltr',
					autoComplete: 'off',
					autoCapitalize: 'characters',
					spellCheck: false,
				},
			}}
		/>
	)
}
