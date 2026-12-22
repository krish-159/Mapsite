import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

// The five starter templates live at the repo root, in shared/templates.json,
// because BOTH sides use them: the API seeds them into MongoDB, and the
// frontend bundles them as the offline fallback. One file, two consumers.
const here = path.dirname(fileURLToPath(import.meta.url))
const sharedDir = path.resolve(here, '../shared')

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  resolve: {
    alias: {
      '@shared': sharedDir,
    },
  },

  server: {
    allowedHosts: true,

    // The app imports JSON from ../shared, so the dev server needs
    // permission to serve that folder.
    fs: {
      allow: [here, sharedDir],
    },

    // The template API runs separately on :5000 (npm run dev in server/).
    // Proxying /api here means the frontend can just call "/api/templates"
    // and never has to care about CORS during development.
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
})
