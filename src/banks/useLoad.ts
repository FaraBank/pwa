import { useCallback, useEffect, useState } from 'react'

type LoadState<T> = { status: 'loading' } | { status: 'failed' } | { status: 'ready'; data: T }

/**
 * Runs `load` on mount and whenever it changes, so wrap it in useCallback or define it outside the component.
 * A change of `language` runs it again in the background: the current data stays until the new data arrives.
 */
export function useLoad<T>(load: () => Promise<T>, language?: string) {
	const [attempt, setAttempt] = useState(0)
	const [result, setResult] = useState<{ load: () => Promise<T>; attempt: number; state: LoadState<T> }>()

	useEffect(() => {
		let active = true
		const finish = (state: LoadState<T>) => {
			if (!active) return
			setResult((current) => {
				const isCurrent = current?.load === load && current.attempt === attempt
				// Data in the previous language is better than losing a form the user is filling in.
				if (state.status === 'failed' && isCurrent && current.state.status === 'ready') return current
				return { load, attempt, state }
			})
		}
		load().then(
			(data) => finish({ status: 'ready', data }),
			() => finish({ status: 'failed' }),
		)
		return () => {
			active = false
		}
	}, [load, attempt, language])

	const retry = useCallback(() => setAttempt((count) => count + 1), [])
	// A result of an earlier load or attempt is out of date, so it counts as loading.
	const state: LoadState<T> =
		result?.load === load && result.attempt === attempt ? result.state : { status: 'loading' }
	return { state, retry }
}
