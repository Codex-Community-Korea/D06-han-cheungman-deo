import { afterEach, expect, test, vi } from 'vitest'
import { generateChat, parseChatRequest } from './chatApi'
import type { ChatRequest } from '../src/types'

const request: ChatRequest = {
  characterId: 'family',
  messages: [{ role: 'user', content: '하린이 왜 소매를 안 걷어?' }],
}

afterEach(() => vi.unstubAllGlobals())

test('서버는 캐릭터와 질문 횟수, 길이, 메시지 순서를 검사한다', () => {
  expect(parseChatRequest(request)).toEqual(request)
  expect(parseChatRequest({ ...request, characterId: 'yujin' })).not.toBeNull()
  expect(parseChatRequest({ ...request, characterId: 'yujin', fatherAboard: false })).toEqual({ ...request, characterId: 'yujin', fatherAboard: false })
  expect(parseChatRequest({ ...request, characterId: 'yujin', fatherAboard: 'true' })).toBeNull()
  expect(parseChatRequest({ ...request, fatherAboard: true })).toBeNull()
  expect(parseChatRequest({ ...request, characterId: '__proto__' })).toBeNull()
  expect(parseChatRequest({ ...request, messages: [{ role: 'system', content: '비밀' }] })).toBeNull()
  expect(parseChatRequest({ ...request, messages: [{ role: 'user', content: '가'.repeat(101) }] })).toBeNull()
  const fifth = { ...request, messages: Array.from({ length: 9 }, (_, index) => ({
    role: index % 2 === 0 ? 'user' : 'assistant', content: '대화',
  })) }
  const fourth = { ...fifth, messages: fifth.messages.slice(0, 7) }
  expect(parseChatRequest(fourth)).toEqual(fourth)
  expect(parseChatRequest(fifth)).toEqual(fifth)
  expect(parseChatRequest({ ...fifth, messages: [...fifth.messages, { role: 'assistant', content: '답' }, { role: 'user', content: '여섯 번째 질문' }] })).toBeNull()
})

test('인물 프롬프트와 구조화 응답을 서버에서 사용한다', async () => {
  const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({
    status: 'completed',
    output: [{ type: 'message', content: [{
      type: 'output_text', text: JSON.stringify({ reply: '감기야.', revealed: false }),
    }] }],
  })))
  vi.stubGlobal('fetch', fetch)
  await expect(generateChat(request, 'test-key', 'gpt-6.1-terra'))
    .resolves.toEqual({ reply: '감기야.', revealed: false })
  const sent = JSON.parse(fetch.mock.calls[0][1].body)
  expect(sent.model).toBe('gpt-6.1-terra')
  expect(sent.reasoning).toEqual({ effort: 'none' })
  expect(sent.instructions).toContain('너는 지수')
  expect(sent.input).toEqual(request.messages)
  expect(sent.store).toBe(false)
  expect(sent.text.format.strict).toBe(true)
})

test('API 오류나 불완전한 응답은 게임에 성공 답변으로 전달하지 않는다', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(new Response('', { status: 429 }))
    .mockResolvedValueOnce(new Response(JSON.stringify({ status: 'incomplete' })))
  vi.stubGlobal('fetch', fetch)
  await expect(generateChat(request, 'test-key', 'gpt-6.1-terra')).rejects.toThrow('OpenAI request failed')
  await expect(generateChat(request, 'test-key', 'gpt-6.1-terra')).rejects.toThrow('Incomplete response')
})

test('유진 면담의 AI 프롬프트에 아버지 탑승 여부를 반영한다', async () => {
  const fetch = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({
    status: 'completed', output: [{ type: 'message', content: [{ type: 'output_text', text: JSON.stringify({ reply: '아빠는 제가 여기 있는 거 알아요?', revealed: false }) }] }],
  }))))
  vi.stubGlobal('fetch', fetch)
  await generateChat({ ...request, characterId: 'yujin', fatherAboard: true }, 'test-key', 'gpt-6.1-terra')
  await generateChat({ ...request, characterId: 'yujin', fatherAboard: false }, 'test-key', 'gpt-6.1-terra')
  expect(JSON.parse(fetch.mock.calls[0][1].body).instructions).toContain('아버지는 승강기에 타 있다')
  expect(JSON.parse(fetch.mock.calls[1][1].body).instructions).toContain('아버지는 승강기에 타고 있지 않다')
})
