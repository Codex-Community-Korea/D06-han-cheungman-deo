import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { chatApi } from './server/chatApi.ts'

export default defineConfig({
  plugins: [react(), chatApi()],
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/server/**', '**/docs/**', '**/storytelling/**', '**/PRD/**'],
    },
  },
})
