import { afterEach, expect, test, vi } from 'vitest'
import { requestChat } from './client'
import type { ChatRequest } from '../types'

const request: ChatRequest = { characterId: 'family', messages: [{ role: 'user', content: '질문' }] }

afterEach(() => vi.unstubAllGlobals())

test('대화 API에 공통 요청 형식으로 전송하고 유효한 응답을 반환한다', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ reply: '답변', revealed: false })))
  vi.stubGlobal('fetch', fetch)
  await expect(requestChat(request)).resolves.toEqual({ reply: '답변', revealed: false })
  expect(fetch).toHaveBeenCalledWith('/api/chat', expect.objectContaining({
    method: 'POST', body: JSON.stringify(request),
  }))
})

test('API 오류 및 잘못된 응답은 면담 화면으로 오류를 전달한다', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response('', { status: 501 }))
    .mockResolvedValueOnce(new Response(JSON.stringify({ reply: '', revealed: false })))
  vi.stubGlobal('fetch', fetch)
  await expect(requestChat(request)).rejects.toThrow('501')
  await expect(requestChat(request)).rejects.toThrow('Invalid chat response')
})
