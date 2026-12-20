import type { Id } from '../types'
import type { Ending } from './ending'

// 도감 저장 기능에서 사용하는 공통 데이터 형식. 저장 및 화면 연결은 후속 작업이다.
export type Codex = {
  found: Id[]
  endings: Ending[]
}
