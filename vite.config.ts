import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [react()],
	// The OAuth redirect URI is registered for this exact port.
	server: { port: 5173, strictPort: true },
	preview: { port: 5173, strictPort: true },
	// "build/" is what the shared .gitignore excludes.
	build: { outDir: 'build' },
	test: { environment: 'jsdom', restoreMocks: true, unstubGlobals: true },
})
