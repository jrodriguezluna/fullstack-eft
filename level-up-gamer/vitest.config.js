import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

// Configuración de los tests (separada de vite.config.js para no tocar la de la app).
// Todos los tests viven en la carpeta /tests, fuera de /src.
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    include: ['tests/**/*.test.{js,jsx}'],
    css: false,
    env: { VITE_GOOGLE_CLIENT_ID: '' }, // Google desactivado por defecto en los tests
  },
})
