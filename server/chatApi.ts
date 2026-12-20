import type { Plugin } from 'vite'
import type { IncomingMessage } from 'node:http'
import type { ChatRequest, ChatResponse, Id, Message } from '../src/types'
import { MAX_QUESTIONS } from '../src/types.ts'
import { commonPrompt, prompts } from './prompts.ts'

const MAX_BODY_BYTES = 16_384
const DEFAULT_MODEL = 'gpt-6.1-terra'

export function parseChatRequest(value: unknown): ChatRequest | null {
  if (typeof value !== 'object' || value === null ||
    !('characterId' in value) || typeof value.characterId !== 'string' ||
    !Object.hasOwn(prompts, value.characterId) ||
    !('messages' in value) || !Array.isArray(value.messages) ||
    value.messages.length % 2 !== 1 || value.messages.length > MAX_QUESTIONS * 2 - 1) return null

  const messages: Message[] = []
  for (const [index, message] of value.messages.entries()) {
    const role = index % 2 === 0 ? 'user' : 'assistant'
    if (typeof message !== 'object' || message === null ||
      message.role !== role || typeof message.content !== 'string') return null
    const content = message.content.trim()
    if (!content || content.length > (role === 'user' ? 100 : 500)) return null
    messages.push({ role, content })
  }
  if ('fatherAboard' in value && (value.characterId !== 'yujin' || typeof value.fatherAboard !== 'boolean')) return null
  return {
    characterId: value.characterId as Id, messages,
    ...('fatherAboard' in value && typeof value.fatherAboard === 'boolean' ? { fatherAboard: value.fatherAboard } : {}),
  }
}

async function readBody(request: IncomingMessage): Promise<unknown> {
  const chunks: Buffer[] = []
  let size = 0
  for await (const chunk of request) {
    const buffer = Buffer.from(chunk)
    size += buffer.length
    if (size > MAX_BODY_BYTES) throw new Error('Request too large')
    chunks.push(buffer)
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'))
}

export async function generateChat(
  request: ChatRequest,
  apiKey: string,
  model: string,
): Promise<ChatResponse> {
  const fatherContext = request.characterId === 'yujin' && request.fatherAboard !== undefined
    ? `\n현재 상황: ${request.fatherAboard
      ? '아버지는 승강기에 타 있다. 재회한 상황을 기억하고 반말로 아버지에게 말할 수 있다.'
      : '아버지는 승강기에 타고 있지 않다. 어느 층에 남았는지 단정하지 않는다.'}`
    : ''
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      model,
      ...(model === DEFAULT_MODEL ? { reasoning: { effort: 'none' } } : {}),
      instructions: `${commonPrompt}\n\n${prompts[request.characterId]}${fatherContext}`,
      input: request.messages,
      store: false,
      max_output_tokens: 250,
      text: {
        format: {
          type: 'json_schema',
          name: 'character_reply',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              revealed: { type: 'boolean' },
            },
            required: ['reply', 'revealed'],
            additionalProperties: false,
          },
        },
      },
    }),
  })
  if (!response.ok) throw new Error('OpenAI request failed')

  const result = await response.json() as {
    status?: string
    output?: { type: string; content?: { type: string; text?: string }[] }[]
  }
  if (result.status !== 'completed') throw new Error('Incomplete response')
  const content = result.output?.find(item => item.type === 'message')?.content
    ?.find(item => item.type === 'output_text')?.text
  if (!content) throw new Error('Missing response text')

  const answer: unknown = JSON.parse(content)
  if (typeof answer !== 'object' || answer === null ||
    !('reply' in answer) || typeof answer.reply !== 'string' ||
    !answer.reply.trim() || answer.reply.length > 500 ||
    !('revealed' in answer) || typeof answer.revealed !== 'boolean') {
    throw new Error('Invalid chat response')
  }
  return { reply: answer.reply.trim(), revealed: answer.revealed }
}

export function chatApi(apiKey = '', model = DEFAULT_MODEL): Plugin {
  return {
    name: 'game-chat-api',
    configureServer(server) {
      server.middlewares.use('/api/chat', async (request, response) => {
        response.setHeader('Content-Type', 'application/json; charset=utf-8')
        response.setHeader('Cache-Control', 'no-store')
        const send = (status: number, body: ChatResponse | { error: string }) => {
          response.statusCode = status
          response.end(JSON.stringify(body))
        }

        if (request.method !== 'POST') {
          response.setHeader('Allow', 'POST')
          return send(405, { error: 'POST 요청만 허용됩니다.' })
        }
        if (!request.headers['content-type']?.startsWith('application/json')) {
          return send(415, { error: 'JSON 요청이 필요합니다.' })
        }
        if (Number(request.headers['content-length']) > MAX_BODY_BYTES) {
          return send(413, { error: '요청이 너무 큽니다.' })
        }

        let chat: ChatRequest | null
        try {
          chat = parseChatRequest(await readBody(request))
        } catch {
          return send(400, { error: '잘못된 대화 요청입니다.' })
        }
        if (!chat) return send(400, { error: '잘못된 대화 요청입니다.' })
        if (!apiKey) return send(503, { error: 'AI 서버 설정이 필요합니다.' })

        try {
          send(200, await generateChat(chat, apiKey, model))
        } catch {
          send(502, { error: '대화 응답을 받지 못했습니다.' })
        }
      })
    },
  }
}
