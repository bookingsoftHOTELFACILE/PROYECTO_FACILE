import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:4001',
        changeOrigin: true,
      },
      '/health': {
        target: 'http://localhost:4001',
        changeOrigin: true,
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      include: ['src/utils/**', 'src/data/catalogo.js'],
      // Semana 8 (Ashly Echeverri): Umbrales estrictos del 80% en CI para sustentacion
      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },
    },
  }
})
