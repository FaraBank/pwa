import path from 'node:path'
import compression from 'compression'
import express from 'express'

const port = Number(process.env.PORT ?? 3000)
const buildDirectory = path.resolve(import.meta.dirname, 'build')

function requireUrl(name) {
	const value = process.env[name]?.trim()
	if (!value || !/^https?:$/.test(URL.parse(value)?.protocol ?? '')) {
		console.error(`${name} must be set to an http(s) URL. Refusing to start.`)
		process.exit(1)
	}
	return value
}

const config = JSON.stringify({
	FAB_AUTH_REALM_URL: requireUrl('FAB_AUTH_REALM_URL'),
	FAB_API_URL: requireUrl('FAB_API_URL'),
})

const app = express()
app.disable('x-powered-by')
app.use(compression())
app.use((_req, res, next) => {
	res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer' })
	next()
})

app.get('/config.js', (_req, res) => {
	res.type('application/javascript').set('Cache-Control', 'no-store').send(`window.__APP_CONFIG__=${config};`)
})

// File names in /assets contain a content hash, so they never change.
app.use('/assets', express.static(path.join(buildDirectory, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }))
app.use(express.static(buildDirectory, { index: false, maxAge: 0 }))

// Client-side routes, including the /auth/callback that Keycloak returns to.
app.get('/{*path}', (_req, res) => {
	res.set('Cache-Control', 'no-cache').sendFile('index.html', { root: buildDirectory })
})

const server = app.listen(port, (error) => {
	if (error) throw error
	console.log(`[pwa-fab] listening on port ${port}`)
})

for (const signal of ['SIGTERM', 'SIGINT']) {
	process.once(signal, () => server.close())
}
