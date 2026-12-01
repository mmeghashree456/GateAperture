import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath } from 'node:url'

export default defineConfig(async ({ command }) => ({
  plugins: [tailwindcss(), command === 'serve' && (await import('./scripts/dev-api.mjs')).devApi()],
  build: {
    outDir: 'dist/client',
    rollupOptions: {
      input: {
        workspace: fileURLToPath(new URL('./index.html', import.meta.url)),
        login: fileURLToPath(new URL('./login.html', import.meta.url)),
      },
    },
  },
}))
