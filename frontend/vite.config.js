import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const server = {
  host: '0.0.0.0',
  port: 5000,
  allowedHosts: true,
  proxy: { '/api': 'http://127.0.0.1:3000' },
}

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server,
  preview: server,
})
