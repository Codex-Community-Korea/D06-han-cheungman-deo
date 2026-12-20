import type { Plugin } from 'vite'

export function chatApi(): Plugin {
  return {
    name: 'game-chat-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', (request, response) => {
        // B 담당: 요청 검증과 OpenAI API 호출을 이 핸들러에 구현한다.
        response.statusCode = request.method === 'POST' ? 501 : 405
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.end(JSON.stringify({ error: 'AI 대화 서버 구현 전' }))
      })
    },
  }
}
