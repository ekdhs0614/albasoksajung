import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    strictPort: false,
    allowedHosts: [
      'snap--jkkx-oaqat.ap-northeast-2.arkain.site',
      'localhost',
      '127.0.0.1',
      '10.1.107.15'
    ]
  }
})