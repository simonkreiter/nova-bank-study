import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Published on GitHub Pages under /nova-bank-study/. The build goes to docs/ so Pages can serve it from main.
export default defineConfig({
  base: '/nova-bank-study/',
  plugins: [react()],
  build: { outDir: 'docs', emptyOutDir: true },
  server: { port: 5231 }
})
