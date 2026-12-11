import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Relative base path ensures GitHub Pages works under any repository subpath or custom domain
export default defineConfig({
  base: './',
  plugins: [react()],
})
