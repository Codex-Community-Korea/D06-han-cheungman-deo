import type { ChatRequest, ChatResponse } from '../types'

export type ChatClient = (request: ChatRequest) => Promise<ChatResponse>

export const requestChat: ChatClient = async request => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })
  if (!response.ok) throw new Error(`Chat request failed: ${response.status}`)

  const result: unknown = await response.json()
  if (typeof result !== 'object' || result === null ||
    !('reply' in result) || typeof result.reply !== 'string' || !result.reply.trim() ||
    !('revealed' in result) || typeof result.revealed !== 'boolean') {
    throw new Error('Invalid chat response')
  }
  return { reply: result.reply, revealed: result.revealed }
}
