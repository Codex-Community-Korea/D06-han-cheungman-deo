import { expect, test } from 'vitest'
import { createInitialState } from './reducer'
import { passengerMotion } from './passengerMotion'
import type { State } from '../types'

test('최초 승하차는 인물과 방향별로 기록하고 새 게임에서는 초기화한다', () => {
  const state: State = { ...createInitialState(), phase: 'boarding', floor: 20 }
  const toggle = { type: 'toggle', id: 'yujin' } as const
  const first = passengerMotion(state, toggle, new Set())!
  expect(first).toMatchObject({ kind: 'enter', quick: false, showBack: false })
  const seen = new Set([first.key])
  expect(passengerMotion(state, toggle, seen)?.quick).toBe(true)
  expect(passengerMotion(state, { type: 'toggle', id: 'elder' }, seen)?.quick).toBe(false)
  const aboard: State = { ...state, aboard: ['yujin'] }
  const exit = passengerMotion(aboard, toggle, seen)!
  expect(exit).toMatchObject({ kind: 'exit', quick: false, showBack: true })
  seen.add(exit.key)
  expect(passengerMotion(aboard, toggle, seen)).toMatchObject({ quick: true, showBack: false })
  seen.clear()
  expect(passengerMotion(state, toggle, seen)?.quick).toBe(false)
})

test('두식이 따라 내릴 때만 실제 출발 직전에 작별 장면을 재생한다', () => {
  const state: State = { ...createInitialState(), floor: 20, phase: 'boarding', aboard: ['mechanic'] }
  const depart = { type: 'depart', ambushRoll: 1 } as const
  const seen = new Set<string>()
  expect(passengerMotion(state, depart, seen)).toMatchObject({ kind: 'farewell', showBack: true })
  expect(passengerMotion(state, depart, new Set(['exit:mechanic']))?.showBack).toBe(false)
  expect(passengerMotion({ ...state, aboard: ['mechanic', 'yujin'] }, depart, seen)).toBeUndefined()
  const last: State = { ...state, floor: 10, disembarked: ['yujin'] }
  expect(passengerMotion(last, depart, seen)).toBeUndefined()
  expect(passengerMotion({ ...last, phase: 'final' }, depart, seen)?.kind).toBe('farewell')
})
