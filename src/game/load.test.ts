import { describe, expect, test } from 'vitest'
import type { Id } from '../types'
import { canDepart, capacity, currentLoad } from './load'
import { createInitialState } from './reducer'

describe('하중 규칙', () => {
  test.each([
    [100, 520],
    [85, 460],
    [70, 400],
    [55, 340],
    [30, 240],
    [15, 180],
  ])('내구도 %i의 허용 하중은 %i kg', (durability, expected) => {
    expect(capacity({ ...createInitialState(), durability })).toBe(expected)
  })

  test('층별 누적 하중 및 출발 경계', () => {
    const aboard: Id[] = ['family', 'mechanic', 'doctor', 'criminal', 'elder', 'yujin', 'mother']
    const state = createInitialState()
    expect(currentLoad({ ...state, aboard: aboard.slice(0, 3) })).toBe(295)
    expect(currentLoad({ ...state, aboard: aboard.slice(0, 4) })).toBe(365)
    expect(currentLoad({ ...state, aboard: aboard.slice(0, 6) })).toBe(460)
    expect(currentLoad({ ...state, aboard })).toBe(520)
    expect(canDepart({ ...state, aboard, durability: 100 })).toBe(true)
    expect(canDepart({ ...state, aboard, durability: 99 })).toBe(false)
  })
})
