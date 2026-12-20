import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import { createInitialState, gameReducer } from '../game/reducer'
import { Profiles } from './Profiles'
import { Interview } from './Interview'
import { Boarding } from './Boarding'
import { CableEvent } from './CableEvent'
import { FinalChoice } from './FinalChoice'
import { Ending } from './Ending'
import type { State } from '../types'

const noop = () => {}
const state = createInitialState()

test('공개 프로필과 단서가 등장 층에 따라 표시된다', () => {
  const html = renderToStaticMarkup(<Profiles state={{ ...state, phase: 'profiles' }} onNext={noop} />)
  expect(html).toContain('지수 · 하린')
  expect(html).toContain('찢긴 진료 기록')
  expect(html).not.toContain('박은정')
})

test('세 질문을 사용한 면담 대상은 입력을 잠그고 다른 대상의 질문은 유지한다', () => {
  let interview: State = { ...state, phase: 'interview' }
  for (let index = 0; index < 3; index++) {
    interview = gameReducer(interview, {
      type: 'asked', characterId: 'family', question: '질문', reply: '답', revealed: false,
    })
  }
  const html = renderToStaticMarkup(
    <Interview state={interview} onAnswer={noop} onNext={noop} preview
      requestChat={async () => ({ reply: '답', revealed: false })} />,
  )
  expect(html).toContain('남은 질문 0회')
  expect(html).toContain('3 / 3회')
  expect(html).toMatch(/<input[^>]*disabled/)
})

test('탑승 화면에서 대기자와 탑승자가 각각 표시된다', () => {
  const html = renderToStaticMarkup(
    <Boarding state={{ ...state, phase: 'boarding', aboard: ['doctor'] }} onToggle={noop} onDepart={noop} />,
  )
  expect(html).toContain('서미란 내리기')
  expect(html).toContain('지수 · 하린 태우기')
  expect(html).not.toContain('서미란 태우기')
})

test('케이블 손상과 최종 선택은 실제 허용 하중 및 강제 출발을 보여 준다', () => {
  const final: State = { ...state, phase: 'final', floor: 25, durability: 30, aboard: ['family', 'doctor', 'elder'] }
  const cable = renderToStaticMarkup(<CableEvent state={final} onNext={noop} />)
  expect(cable).toContain('240')
  const overloaded = renderToStaticMarkup(<FinalChoice state={final} onToggle={noop} onDepart={noop} />)
  expect(overloaded).toContain('5 kg 초과')
  expect(overloaded).toContain('하중 초과 강제 출발')
  const safe = renderToStaticMarkup(
    <FinalChoice state={{ ...final, aboard: ['family', 'doctor'] }} onToggle={noop} onDepart={noop} />,
  )
  expect(safe).not.toContain('하중 초과 강제 출발')
})

test('두 엔딩을 다른 결과로 보여 준다', () => {
  const safe = renderToStaticMarkup(<Ending state={{ ...state, phase: 'ending', floor: 1 }} onRestart={noop} />)
  const crash = renderToStaticMarkup(
    <Ending state={{ ...state, phase: 'ending', floor: 25, durability: 15, aboard: ['family', 'doctor'] }} onRestart={noop} />,
  )
  expect(safe).toContain('무사 도착')
  expect(crash).toContain('추락')
})
