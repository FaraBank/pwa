import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parseEnv } from 'node:util'
import react from '@vitejs/plugin-react'
import type { Connect, Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

/** Serves /config.js from .env, as docker/runtime-config.sh does in the container. Defaults match compose.yml. */
function runtimeConfig(): Plugin {
	const serve = (middlewares: Connect.Server, root: string) => {
		// Not loadEnv: FAB_ variables exported in the shell for other projects would win over .env.
		const file = join(root, '.env')
		const env = existsSync(file) ? parseEnv(readFileSync(file, 'utf8')) : {}
		const config = JSON.stringify({
			FAB_AUTH_REALM_URL: env.FAB_AUTH_REALM_URL || 'http://localhost:19213/realms/fab',
			FAB_API_URL: env.FAB_API_URL || 'http://localhost:19200',
		})
		middlewares.use('/config.js', (_req, res) => {
			res.setHeader('Content-Type', 'application/javascript')
			res.setHeader('Cache-Control', 'no-store')
			res.end(`window.__APP_CONFIG__=${config};`)
		})
	}
	return {
		name: 'runtime-config',
		configureServer: ({ middlewares, config }) => serve(middlewares, config.root),
		configurePreviewServer: ({ middlewares, config }) => serve(middlewares, config.root),
	}
}

export default defineConfig({
	plugins: [react(), runtimeConfig()],
	// The OAuth redirect URI is registered for this exact port.
	server: { port: 5191, strictPort: true },
	preview: { port: 5191, strictPort: true },
	// "build/" is what the shared .gitignore excludes.
	build: { outDir: 'build' },
	test: { environment: 'jsdom', setupFiles: ['./vitest.setup.ts'], restoreMocks: true, unstubGlobals: true },
})
