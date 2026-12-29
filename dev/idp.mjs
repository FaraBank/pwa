// Local OpenID Connect provider for development only. It accepts any username and password.
import Provider from 'oidc-provider'

const issuer = 'http://localhost:4000'
const app = 'http://localhost:5173'

const provider = new Provider(issuer, {
	clients: [
		{
			client_id: 'pwa-fab',
			token_endpoint_auth_method: 'none',
			grant_types: ['authorization_code', 'refresh_token'],
			response_types: ['code'],
			redirect_uris: [`${app}/auth/callback`],
			post_logout_redirect_uris: [`${app}/`],
		},
	],
	claims: { openid: ['sub'], profile: ['name'], email: ['email'] },
	clientBasedCORS: (_ctx, origin) => origin === app,
	features: { revocation: { enabled: true } },
	findAccount: (_ctx, id) => ({
		accountId: id,
		claims: () => ({ sub: id, name: id, email: `${id}@example.test` }),
	}),
	issueRefreshToken: (_ctx, client) => client.grantTypeAllowed('refresh_token'),
	rotateRefreshToken: true,
	ttl: { AccessToken: Number(process.env.ACCESS_TOKEN_TTL ?? 300) },
})

provider.listen(4000, 'localhost', () => console.log(`Development identity provider on ${issuer}`))
