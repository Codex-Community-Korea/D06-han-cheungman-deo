export type Phase = 'title' | 'intro' | 'transit' | 'profiles' | 'interview' | 'boarding' | 'cable' | 'final' | 'falling' | 'ending'
export type Floor = 100 | 80 | 60 | 50 | 40 | 20 | 10 | 1
export type Id = 'family' | 'doctor' | 'mechanic' | 'elder' | 'mother' | 'criminal' | 'yujin'

export const MAX_QUESTIONS = 5

export type Message = {
  role: 'user' | 'assistant'
  content: string
}

export type State = {
  phase: Phase
  floor: Floor
  fromFloor: Floor | null
  durability: number
  cableDamaged: boolean
  ambushed: boolean
  greed: boolean
  left: Id[]
  disembarked: Id[]
  interviewIndex: number
  aboard: Id[]
  chats: Record<Id, Message[]>
  found: Id[]
}

export type Action =
  | { type: 'next' }
  | { type: 'toggle'; id: Id }
  | { type: 'asked'; characterId: Id; question: string; reply: string; revealed: boolean }
  | { type: 'depart'; ambushRoll: number; force?: boolean }
  | { type: 'restart' }

export type ChatRequest = {
  characterId: Id
  messages: Message[]
  fatherAboard?: boolean
}

export type ChatResponse = {
  reply: string
  revealed: boolean
}
