import type { Id } from '../src/types'

// B 담당: 캐릭터별 비공개 프롬프트는 서버에서만 관리한다.
export const prompts: Partial<Record<Id, string>> = {}
