import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { standaloneTools } from './src/standalone-tools.js'

export default defineConfig({
  base: '/cours-techno/',
  optimizeDeps: { entries: ['index.html'] },
  plugins: [react(), standaloneTools()],
})
