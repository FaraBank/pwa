import { cleanup, render, screen } from '@testing-library/react'
import { User } from 'oidc-client-ts'
import { afterEach, expect, test } from 'vitest'
import { AuthContext } from '../auth/authContext'
import { env } from '../config/env'
import i18n from '../i18n'
import { ProfilePage } from './ProfilePage'

const user = new User({
	access_token: 'a',
	token_type: 'Bearer',
	profile: { sub: 'user-1', iss: 'i', aud: 'a', exp: 0, iat: 0 },
})

afterEach(cleanup)

test.each([
	['en', 'Manage profile'],
	['fa', 'مدیریت نمایه'],
])('the profile page links to the Keycloak account console (%s)', async (language, label) => {
	await i18n.changeLanguage(language)

	render(
		<AuthContext value={{ status: 'ready', user }}>
			<ProfilePage />
		</AuthContext>,
	)

	const link = screen.getByRole('link', { name: label })
	expect(link.getAttribute('href')).toBe(`${env.oidcAuthority}/account/`)
	expect(link.getAttribute('target')).toBe('_blank')
})
