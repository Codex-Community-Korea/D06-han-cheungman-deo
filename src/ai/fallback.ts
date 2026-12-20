import type { ChatClient } from './client'

export const fallbackReply = '지금은 답하기 어렵습니다.'
export const previewChat: ChatClient = async () => ({ reply: fallbackReply, revealed: false })
