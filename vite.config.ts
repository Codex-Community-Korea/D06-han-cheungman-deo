import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { chatApi } from './server/chatApi.ts'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react(), chatApi(env.OPENAI_API_KEY, env.OPENAI_MODEL || undefined)],
    server: {
      fs: {
        deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/server/**', '**/docs/**', '**/storytelling/**', '**/PRD/**'],
      },
    },
  }
})
