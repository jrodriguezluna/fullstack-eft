import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// /api y /uploads se reenvían a Spring Boot (localhost:8080)
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
      '/uploads': 'http://localhost:8080',
    },
  },
})
