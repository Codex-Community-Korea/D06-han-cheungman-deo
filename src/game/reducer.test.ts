import { describe, expect, test } from 'vitest'
import type { Action, Id, State } from '../types'
import { resolveEnding } from './ending'
import { capacity, currentLoad } from './load'
import { createInitialState, gameReducer, remainingQuestions, waitingPassengers } from './reducer'

function apply(state: State, ...actions: Action[]): State {
  return actions.reduce(gameReducer, state)
}

function board(state: State, ...ids: Id[]): State {
  return apply(state, { type: 'next' }, { type: 'next' }, ...ids.map(id => ({ type: 'toggle' as const, id })))
}

function depart(state: State, ambushRoll = 1, force = false): State {
  return gameReducer(state, { type: 'depart', ambushRoll, force })
}

function reachB50(ambushRoll = 1, mechanic = true, criminal = true): State {
  const start = gameReducer(createInitialState(), { type: 'next' })
  const b100 = board(start, 'family', 'doctor', ...(mechanic ? ['mechanic' as const] : []))
  const b75 = board(depart(b100), 'mother', ...(criminal ? ['criminal' as const] : []))
  return depart(b75, ambushRoll)
}

function reachFinal(ambushRoll = 1, mechanic = true): State {
  let b50 = board(reachB50(ambushRoll, mechanic), 'elder')
  if (b50.ambushed && mechanic) b50 = apply(b50, { type: 'toggle', id: 'mother' })
  return apply(depart(b50), { type: 'next' })
}

describe('게임 진행', () => {
  test('첫 층에서 출발하여 무사 도착하고 초기화한다', () => {
    let state = reachFinal()
    expect(state).toMatchObject({ phase: 'final', floor: 25, durability: 70 })
    expect(currentLoad(state)).toBe(480)
    expect(depart(state)).toBe(state)
    state = apply(state, { type: 'toggle', id: 'doctor' })
    expect(currentLoad(state)).toBe(400)
    state = depart(state)
    expect(state).toMatchObject({ phase: 'ending', floor: 1 })
    expect(resolveEnding(state)).toBe('safe')
    expect(apply(state, { type: 'restart' })).toEqual(createInitialState())
  })

  test('최종 층 하중 초과 강제 출발 시 추락한다', () => {
    const final = reachFinal()
    const ending = depart(final, 1, true)
    expect(ending).toMatchObject({ phase: 'ending', floor: 25 })
    expect(resolveEnding(ending)).toBe('crash')
    expect(apply(ending, { type: 'toggle', id: 'doctor' })).toBe(ending)
  })

  test('B50 습격 발생 시 하중 초과 출발을 차단한다', () => {
    const b50 = board(reachB50(0), 'elder')
    expect(b50).toMatchObject({ phase: 'boarding', floor: 50, ambushed: true, durability: 85 })
    expect(capacity(b50)).toBe(460)
    expect(depart(b50, 0, true)).toBe(b50)
    const final = reachFinal(0)
    expect(capacity(final)).toBe(340)
    expect(currentLoad(final)).toBe(420)
    const safe = depart(apply(final, { type: 'toggle', id: 'doctor' }))
    expect(currentLoad(safe)).toBe(340)
    expect(resolveEnding(safe)).toBe('safe')
    expect(safe.floor).toBe(1)
  })

  test('무혁이 타지 않았거나 확률값이 0.5 이상이면 습격 없음', () => {
    expect(reachB50(0, true, false).ambushed).toBe(false)
    expect(reachB50(0.5).ambushed).toBe(false)
    expect(reachB50(0.49).ambushed).toBe(true)
  })

  test.each([
    [1, 70, 30, 240],
    [0, 55, 15, 180],
  ])('케이블 손상 후 정비공을 내리면 내구도 보너스가 사라진다', (roll, before, after, limit) => {
    const final = reachFinal(roll)
    expect(final.durability).toBe(before)
    const removed = apply(final, { type: 'toggle', id: 'mechanic' })
    expect(removed.durability).toBe(after)
    expect(capacity(removed)).toBe(limit)
    expect(apply(removed, { type: 'toggle', id: 'mechanic' })).toBe(removed)
    expect(reachFinal(roll, false).durability).toBe(after)
  })

  test('현재 층 대기자만 태울 수 있고 하차하거나 남겨진 인물은 다시 태울 수 없다', () => {
    const start = apply(createInitialState(), { type: 'next' })
    const b100 = board(start, 'family', 'elder')
    expect(b100.aboard).toEqual(['family'])
    const removed = apply(b100, { type: 'toggle', id: 'family' })
    expect(apply(removed, { type: 'toggle', id: 'family' })).toBe(removed)
    const b75 = depart(removed)
    expect(b75.left).toEqual(['family', 'doctor', 'mechanic'])
    expect(waitingPassengers(b75)).toEqual(['mother', 'criminal'])
    const boarding = board(b75, 'doctor')
    expect(boarding.aboard).toEqual([])
  })
})

test('캐릭터별 세 번의 질문과 공개 정보만 기록한다', () => {
  const interview = apply(createInitialState(), { type: 'next' }, { type: 'next' })
  const asked: Action = { type: 'asked', characterId: 'family', question: '질문', reply: '답', revealed: true }
  expect(apply(interview, { ...asked, characterId: 'elder' })).toBe(interview)
  expect(apply(interview, { ...asked, question: ' ' })).toBe(interview)
  expect(apply(interview, { ...asked, question: '가'.repeat(101) })).toBe(interview)
  expect(apply(interview, { ...asked, reply: '' })).toBe(interview)
  const answered = apply(interview, asked, asked, asked)
  expect(remainingQuestions(answered, 'family')).toBe(0)
  expect(remainingQuestions(answered, 'doctor')).toBe(3)
  expect(answered.chats.family).toHaveLength(6)
  expect(answered.found).toEqual(['family'])
  expect(answered.aboard).toEqual(interview.aboard)
  expect(answered.durability).toBe(interview.durability)
  expect(apply(answered, asked)).toBe(answered)
})
