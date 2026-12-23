import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  // "/" on a custom domain; the deploy workflow sets the sub-path for github.io.
  base: `${(process.env.BASE_PATH ?? '').replace(/\/$/, '')}/`,
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
})
