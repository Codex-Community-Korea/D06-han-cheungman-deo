import { describe, expect, test } from 'vitest'
import type { Action, Id, State } from '../types'
import { resolveEnding } from './ending'
import { capacity, currentLoad } from './load'
import { createInitialState, gameReducer, interviewTarget, remainingQuestions, waitingPassengers } from './reducer'

function apply(state: State, ...actions: Action[]): State {
  return actions.reduce(gameReducer, state)
}

function board(state: State, ...ids: Id[]): State {
  let boarding = apply(state, { type: 'next' })
  while (boarding.phase === 'interview') boarding = apply(boarding, { type: 'next' })
  return apply(boarding, ...ids.map(id => ({ type: 'toggle' as const, id })))
}

function depart(state: State, ambushRoll = 1, force = false): State {
  return gameReducer(state, { type: 'depart', ambushRoll, force })
}

function travel(state: State, ambushRoll = 1): State {
  const moving = depart(state, ambushRoll)
  const arrived = moving.phase === 'transit' ? apply(moving, { type: 'next' }) : moving
  return arrived.phase === 'cable' ? apply(arrived, { type: 'next' }) : arrived
}

function reachB20(ambushRoll = 1, mechanic = true, criminal = true): State {
  const start = gameReducer(createInitialState(), { type: 'next' })
  const b80 = board(travel(start), 'family')
  const b60 = board(travel(b80), ...(mechanic ? ['mechanic' as const] : []))
  const b50 = board(travel(b60), 'doctor')
  let b40 = board(travel(b50), ...(criminal ? ['criminal' as const] : []))
  if (!mechanic) b40 = apply(b40, { type: 'toggle', id: 'family' })
  return travel(b40, ambushRoll)
}

function reachFinal(ambushRoll = 1, mechanic = true): State {
  let b20 = board(reachB20(ambushRoll, mechanic), 'elder', 'yujin')
  if (mechanic) b20 = apply(b20, { type: 'toggle', id: 'criminal' })
  if (b20.ambushed && mechanic) b20 = apply(b20, { type: 'toggle', id: 'elder' })
  if (!mechanic) b20 = apply(b20, { type: 'toggle', id: 'doctor' })
  const b10 = board(travel(b20), 'mother')
  return depart(b10)
}

describe('게임 진행', () => {
  test('첫 층에서 출발하여 무사 도착하고 초기화한다', () => {
    let state = reachFinal()
    expect(state).toMatchObject({ phase: 'final', floor: 10, durability: 70 })
    expect(currentLoad(state)).toBe(450)
    expect(depart(state)).toBe(state)
    state = apply(state, { type: 'toggle', id: 'mother' })
    expect(currentLoad(state)).toBe(390)
    state = travel(state)
    expect(state).toMatchObject({ phase: 'profiles', floor: 1 })
    state = apply(state, { type: 'next' })
    expect(state).toMatchObject({ phase: 'ending', floor: 1 })
    expect(resolveEnding(state)).toBe('safe')
    expect(apply(state, { type: 'restart' })).toEqual(createInitialState())
  })

  test('최종 층 하중 초과 강제 출발 시 추락한다', () => {
    const final = reachFinal()
    const falling = depart(final, 1, true)
    expect(falling).toMatchObject({ phase: 'falling', floor: 10, greed: false })
    expect(depart(falling)).toBe(falling)
    const ending = apply(falling, { type: 'next' })
    expect(ending).toMatchObject({ phase: 'ending', floor: 10 })
    expect(resolveEnding(ending)).toBe('crash')
    expect(apply(ending, { type: 'toggle', id: 'doctor' })).toBe(ending)
  })

  test('B20 습격으로 이미 손상된 케이블의 허용 하중이 추가로 감소한다', () => {
    const b20 = board(reachB20(0), 'elder', 'yujin')
    expect(b20).toMatchObject({ phase: 'boarding', floor: 20, ambushed: true, durability: 55 })
    expect(capacity(b20)).toBe(340)
    expect(depart(b20, 0, true)).toBe(b20)
    const final = reachFinal(0)
    expect(capacity(final)).toBe(340)
    expect(currentLoad(final)).toBe(395)
    const safe = apply(travel(apply(final, { type: 'toggle', id: 'mother' })), { type: 'next' })
    expect(currentLoad(safe)).toBe(335)
    expect(resolveEnding(safe)).toBe('safe')
    expect(safe.floor).toBe(1)
  })

  test('무혁이 타지 않았거나 확률값이 0.5 이상이면 습격 없음', () => {
    expect(reachB20(0, true, false).ambushed).toBe(false)
    expect(reachB20(0.5).ambushed).toBe(false)
    expect(reachB20(0.49).ambushed).toBe(true)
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

  test('B50에서 B40으로 이동할 때 한 번만 케이블이 손상되고 정차 중 정비공 재탑승으로 보너스를 복구한다', () => {
    const b80 = board(travel(apply(createInitialState(), { type: 'next' })), 'family')
    const b60 = board(travel(b80), 'mechanic')
    const b50 = board(travel(b60), 'doctor')
    const moving = depart(b50)
    expect(moving).toMatchObject({ phase: 'transit', fromFloor: 50, floor: 40, durability: 100 })
    const event = apply(moving, { type: 'next' })
    expect(event).toMatchObject({ phase: 'cable', fromFloor: 50, floor: 40, durability: 70, cableDamaged: true })
    expect(waitingPassengers(event)).toEqual([])
    const arrival = apply(event, { type: 'next' })
    expect(arrival).toMatchObject({ phase: 'profiles', fromFloor: null, durability: 70 })
    const b40 = board(arrival)
    const removed = apply(b40, { type: 'toggle', id: 'mechanic' })
    expect(removed.durability).toBe(30)
    expect(apply(removed, { type: 'toggle', id: 'mechanic' }).durability).toBe(70)
  })

  test('현재 층에서는 하차와 재탑승이 가능하고 출발하면 남겨진다', () => {
    const start = apply(createInitialState(), { type: 'next' })
    const b80 = board(travel(start), 'family', 'elder')
    expect(b80.aboard).toEqual(['family'])
    const removed = apply(b80, { type: 'toggle', id: 'family' })
    expect(removed.left).toEqual([])
    expect(waitingPassengers(removed)).toEqual(['family'])
    expect(currentLoad(removed)).toBe(0)
    const reboarded = apply(removed, { type: 'toggle', id: 'family' })
    expect(reboarded).toEqual(b80)
    const b60 = travel(removed)
    expect(b60.left).toEqual(['family'])
    expect(waitingPassengers(b60)).toEqual(['mechanic'])
    const boarding = board(b60, 'family')
    expect(boarding.aboard).toEqual([])
  })

  test('이전 층에서 태운 승객도 정차 중 하차하면 대기하고 재탑승할 수 있다', () => {
    const b80 = board(travel(apply(createInitialState(), { type: 'next' })), 'family')
    const b60 = board(travel(b80))
    const removed = apply(b60, { type: 'toggle', id: 'family' })
    expect(waitingPassengers(removed)).toEqual(['family', 'mechanic'])
    expect(removed.left).toEqual([])
    expect(apply(removed, { type: 'toggle', id: 'family' })).toEqual(b60)
    const b50 = travel(removed)
    expect(b50.left).toEqual(['family', 'mechanic'])
    expect(waitingPassengers(b50)).toEqual(['doctor'])
  })

  test('새 정차 순서로 B20의 두 인물을 포함한 일곱 팀을 면담한다', () => {
    let state = travel(apply(createInitialState(), { type: 'next' }))
    const route = [
      [80, ['family']], [60, ['mechanic']], [50, ['doctor']],
      [40, ['criminal']], [20, ['elder', 'yujin']], [10, ['mother']],
    ] as const
    for (const [floor, ids] of route) {
      expect(state.floor).toBe(floor)
      expect(waitingPassengers(state)).toEqual(ids)
      state = apply(state, { type: 'next' })
      for (const id of ids) {
        expect(interviewTarget(state)).toBe(id)
        expect(remainingQuestions(state, id)).toBe(5)
        state = apply(state, { type: 'next' })
      }
      expect(state.phase).toBe('boarding')
      const moving = depart(state)
      if (floor === 10) {
        state = moving
        break
      }
      expect(moving).toMatchObject({ phase: 'transit', fromFloor: floor })
      expect(waitingPassengers(moving)).toEqual([])
      expect(apply(moving, { type: 'toggle', id: ids[0] })).toBe(moving)
      state = apply(moving, { type: 'next' })
      if (state.phase === 'cable') state = apply(state, { type: 'next' })
    }
    expect(state).toMatchObject({ floor: 10, phase: 'final' })
  })

  test('B20에서 두 사람을 각각 면담하고 독립적으로 탑승할 수 있다', () => {
    const elder = apply(reachB20(), { type: 'next' })
    const question: Action = { type: 'asked', characterId: 'yujin', question: '질문', reply: '답', revealed: false }
    expect(interviewTarget(elder)).toBe('elder')
    expect(apply(elder, question)).toBe(elder)
    const yujin = apply(elder, { type: 'next' })
    expect(interviewTarget(yujin)).toBe('yujin')
    expect(apply(yujin, question).chats.yujin).toHaveLength(2)
    const boarding = apply(yujin, { type: 'next' }, { type: 'toggle', id: 'yujin' })
    expect(boarding.aboard).toContain('yujin')
    expect(waitingPassengers(boarding)).toEqual(['elder'])
  })

  test('B20에서 유진을 남기면 출발 확정 시 두식도 하차하고 하중 한도를 다시 계산한다', () => {
    const b20 = board(reachB20(), 'elder')
    const ready = apply(b20, { type: 'toggle', id: 'doctor' }, { type: 'toggle', id: 'criminal' })
    expect(ready.aboard).toContain('mechanic')
    expect(ready.durability).toBe(70)
    const moving = depart(ready)
    expect(moving).toMatchObject({ phase: 'transit', fromFloor: 20, floor: 10, durability: 30, greed: false })
    expect(moving.aboard).toEqual(['family', 'elder'])
    expect(moving.left).toEqual(expect.arrayContaining(['mechanic', 'yujin']))
    expect(currentLoad(moving)).toBe(165)
    expect(capacity(moving)).toBe(240)
  })

  test('B20에서 유진을 포기한 뒤 동반 하차로 과적이 되면 강제 출발 선택 없이 욕심 엔딩이 발생한다', () => {
    const all = board(reachB20(), 'elder', 'yujin')
    expect(currentLoad(all)).toBe(460)
    const ready = apply(all, { type: 'toggle', id: 'yujin' })
    expect(currentLoad(ready)).toBe(420)
    const falling = depart(ready)
    expect(falling).toMatchObject({ phase: 'falling', floor: 20, durability: 30, greed: true })
    expect(falling.aboard).not.toContain('mechanic')
    expect(falling.left).toEqual(expect.arrayContaining(['mechanic', 'yujin']))
    expect(currentLoad(falling)).toBe(315)
    expect(capacity(falling)).toBe(240)
    const ending = apply(falling, { type: 'next' })
    expect(ending.phase).toBe('ending')
    expect(resolveEnding(ending)).toBe('greed')
    expect(apply(ending, { type: 'restart' })).toEqual(createInitialState())
  })

  test('B10에서 유진을 내리면 최종 출발까지 두식의 동반 하차가 보류되고, 한도와 같은 하중이면 정상 출발한다', () => {
    const b10: State = {
      ...createInitialState(), phase: 'boarding', floor: 10, durability: 70, cableDamaged: true,
      aboard: ['family', 'mechanic', 'criminal', 'yujin', 'mother'],
    }
    const ready = apply(b10, { type: 'toggle', id: 'yujin' })
    const final = depart(ready)
    expect(final).toMatchObject({ phase: 'final', durability: 70 })
    expect(final.aboard).toContain('mechanic')
    const moving = depart(final)
    expect(moving).toMatchObject({ phase: 'transit', floor: 1, fromFloor: 10, durability: 30, greed: false })
    expect(currentLoad(moving)).toBe(capacity(moving))
    expect(moving.left).toEqual(expect.arrayContaining(['mechanic', 'yujin']))
  })

  test('B10 최종 선택에서 유진을 내린 뒤 과적이면 두식도 하차하면서 자동 추락한다', () => {
    const ready = apply(reachFinal(), { type: 'toggle', id: 'yujin' })
    const falling = depart(ready)
    expect(falling).toMatchObject({ phase: 'falling', floor: 10, durability: 30, greed: true })
    expect(falling.left).toEqual(expect.arrayContaining(['mechanic', 'yujin']))
    expect(resolveEnding(apply(falling, { type: 'next' }))).toBe('greed')
  })

  test('출발 중 면담할 수 없으며 도착 후 문 열림에서 자동 면담으로 진행한다', () => {
    const start = apply(createInitialState(), { type: 'next' })
    expect(start).toMatchObject({ phase: 'intro', floor: 100, aboard: [] })
    expect(waitingPassengers(start)).toEqual([])
    expect(apply(start, { type: 'toggle', id: 'family' })).toBe(start)
    const moving = depart(start)
    expect(moving).toMatchObject({ phase: 'transit', fromFloor: 100, floor: 80 })
    const question: Action = { type: 'asked', characterId: 'family', question: '질문', reply: '답', revealed: false }
    expect(apply(start, question)).toBe(start)
    expect(apply(moving, question)).toBe(moving)
    const arrival = apply(moving, { type: 'next' })
    expect(arrival).toMatchObject({ phase: 'profiles', fromFloor: null, floor: 80 })
    expect(apply(arrival, question)).toBe(arrival)
    const interview = apply(arrival, { type: 'next' })
    expect(interview.phase).toBe('interview')
    expect(apply(interview, question).chats.family).toHaveLength(2)
  })
})

test('캐릭터별 다섯 번의 질문과 공개 정보만 기록한다', () => {
  const interview = apply(travel(apply(createInitialState(), { type: 'next' })), { type: 'next' })
  const asked: Action = { type: 'asked', characterId: 'family', question: '질문', reply: '답', revealed: true }
  expect(apply(interview, { ...asked, characterId: 'elder' })).toBe(interview)
  expect(apply(interview, { ...asked, characterId: 'doctor' })).toBe(interview)
  expect(apply(interview, { ...asked, question: ' ' })).toBe(interview)
  expect(apply(interview, { ...asked, question: '가'.repeat(101) })).toBe(interview)
  expect(apply(interview, { ...asked, reply: '' })).toBe(interview)
  const answered = apply(interview, asked, asked, asked, asked, asked)
  expect(remainingQuestions(answered, 'family')).toBe(0)
  expect(remainingQuestions(answered, 'doctor')).toBe(5)
  expect(answered.chats.family).toHaveLength(10)
  expect(answered.found).toEqual(['family'])
  expect(answered.aboard).toEqual(interview.aboard)
  expect(answered.durability).toBe(interview.durability)
  expect(apply(answered, asked)).toBe(answered)
})
