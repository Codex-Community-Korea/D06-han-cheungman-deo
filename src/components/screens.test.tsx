import { renderToStaticMarkup } from 'react-dom/server'
import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { createInitialState, gameReducer } from '../game/reducer'
import { Profiles } from './Profiles'
import { Intro } from './Intro'
import { Transit } from './Transit'
import { Interview } from './Interview'
import { Boarding } from './Boarding'
import { CableEvent } from './CableEvent'
import { FinalChoice } from './FinalChoice'
import { canConfirmFloor, FloorControl } from './FloorControl'
import { Cabin360 } from './Cabin360'
import { Ending } from './Ending'
import { floors, weights } from '../game/roster'
import { passengerMotion } from '../game/passengerMotion'
import type { State } from '../types'

const noop = () => {}
const state = createInitialState()

test('공개 프로필과 단서가 등장 층에 따라 표시된다', () => {
  const html = renderToStaticMarkup(<Profiles state={{ ...state, floor: 80, phase: 'profiles' }} />)
  expect(html).toContain('지수 · 하린')
  expect(html).not.toContain('찢긴 진료 기록')
  expect(html).not.toContain('박은정')
  const doctor = renderToStaticMarkup(<Profiles state={{ ...state, floor: 50, phase: 'profiles' }} />)
  expect(doctor).toContain('찢긴 진료 기록')
  expect(doctor).not.toContain('지수 · 하린')
  expect(doctor).toContain('문 열림')
  const b20 = renderToStaticMarkup(<Profiles state={{ ...state, floor: 20, phase: 'profiles' }} />)
  expect(b20).toContain('오만수')
  expect(b20).toContain('강유진')
  expect(b20).toContain('40 kg')
  expect(b20).toContain('/images/characters/yujin.png')
  const b10 = renderToStaticMarkup(<Profiles state={{ ...state, floor: 10, phase: 'profiles' }} />)
  expect(b10).toContain('박은정')
})

test('강유진 면담에서 새 소개와 상반신 에셋, 상황별 첫마디를 표시한다', () => {
  const yujin: State = { ...state, floor: 20, phase: 'interview', interviewIndex: 1, aboard: ['mechanic'] }
  const html = renderToStaticMarkup(
    <FloorControl input="" onInput={noop} state={yujin} onDepart={noop}>
      <Interview state={yujin} onAnswer={noop} onNext={noop} preview requestChat={async () => ({ reply: '답', revealed: false })} />
    </FloorControl>,
  )
  expect(html).toContain('강유진')
  expect(html).toContain('아빠, 그 머리끈')
  expect(html).toContain('네가 찾을까 봐.')
  expect(html).toContain('/images/characters/yujin-bust.png')
  expect(html).not.toContain('elder-bust.png')
})

test('B20에서 두식과 유진을 함께 태웠을 때 재회 대사를 표시한다', () => {
  const b20: State = { ...state, floor: 20, phase: 'boarding', aboard: ['mechanic', 'yujin', 'elder'] }
  const reunited = renderToStaticMarkup(<Boarding state={b20} onToggle={noop} />)
  expect(reunited).toContain('올라가면 왜 그날 문을 닫았는지 얘기해 줘.')
  expect(reunited).toContain('이번엔 내가 말하마.')
  expect(reunited).not.toContain('도면을 접어')
  const waiting = renderToStaticMarkup(<Boarding state={{ ...b20, aboard: ['mechanic', 'elder'] }} onToggle={noop} />)
  expect(waiting).not.toContain('올라가면 왜 그날 문을 닫았는지')
})

test('만수의 도면 하차 대사는 만수를 남기는 현재 정차층에서만 표시한다', () => {
  const b20: State = { ...state, floor: 20, phase: 'boarding', aboard: ['family'] }
  const leaving = renderToStaticMarkup(<Boarding state={b20} onToggle={noop} />)
  expect(leaving).toContain('도면을 접어 자기 손에 쥔 채 남는다')
  const previous = renderToStaticMarkup(<FinalChoice state={{ ...b20, floor: 10, phase: 'final', left: ['elder'] }} onToggle={noop} onDepart={noop} />)
  expect(previous).not.toContain('도면을 접어')

  const b10: State = { ...state, floor: 10, phase: 'boarding', aboard: ['family', 'elder'] }
  const removed = gameReducer(b10, { type: 'toggle', id: 'elder' })
  const final = gameReducer(removed, { type: 'depart', ambushRoll: 1 })
  const farewell = renderToStaticMarkup(<FinalChoice state={final} onToggle={noop} onDepart={noop} />)
  expect(farewell).toContain('도면을 접어 자기 손에 쥔 채 남는다')
  const departed = gameReducer(final, { type: 'depart', ambushRoll: 1 })
  expect(departed.disembarked).toEqual([])
  expect(departed.left).toContain('elder')
  expect(departed.aboard).not.toContain('elder')
})

test('무사 도착 엔딩에서 하린과 무혁의 동행 여부에 따라 치료제 전달이 달라진다', () => {
  const ending: State = { ...state, floor: 1, phase: 'ending', aboard: ['family', 'criminal', 'doctor'] }
  const treated = renderToStaticMarkup(<Ending state={ending} onRestart={noop} />)
  expect(treated).toContain('마지막 치료제를 꺼내 지수에게 건넸다')
  expect(treated).toContain('하린의 마지막 치료를 마쳤다')
  const medicine = renderToStaticMarkup(<Ending state={{ ...ending, aboard: ['family', 'criminal'] }} onRestart={noop} />)
  expect(medicine).toContain('마지막 치료제를 꺼내 지수에게 건넸다')
  expect(medicine).toContain('치료할 의사를 찾아야 한다')
  const lost = renderToStaticMarkup(<Ending state={{ ...ending, aboard: ['family', 'doctor'] }} onRestart={noop} />)
  expect(lost).toContain('마지막 치료제는 지상에 도착하지 못했다')
  expect(lost).not.toContain('지수에게 건넸다')
  const crash = renderToStaticMarkup(<Ending state={{ ...ending, floor: 10, durability: 15 }} onRestart={noop} />)
  expect(crash).not.toContain('지수에게 건넸다')
})

test('승강기 이동 화면은 출발 층과 도착 층, 닫힌 문 상태를 표시한다', () => {
  const html = renderToStaticMarkup(<Transit state={{ ...state, phase: 'transit', fromFloor: 100, floor: 80 }} />)
  expect(html).toContain('B100 → B80')
  expect(html).toContain('문 닫힘')
})

test('현재 층 면담 대상만 표시하고 다섯 질문을 사용하면 입력을 잠근다', () => {
  let interview: State = { ...state, floor: 80, phase: 'interview' }
  for (let index = 0; index < 5; index++) {
    interview = gameReducer(interview, {
      type: 'asked', characterId: 'family', question: '질문', reply: '답', revealed: false,
    })
  }
  const html = renderToStaticMarkup(
    <Interview state={interview} onAnswer={noop} onNext={noop} preview
      requestChat={async () => ({ reply: '답', revealed: false })} />,
  )
  expect(html).toContain('남은 질문 0회')
  expect(html).not.toContain('서미란')
  expect(html).toMatch(/<input[^>]*disabled/)
})

test('탑승 화면에서 대기자와 탑승자가 각각 표시된다', () => {
  const html = renderToStaticMarkup(
    <Boarding state={{ ...state, floor: 10, phase: 'boarding', aboard: ['family'] }} onToggle={noop} />,
  )
  expect(html).toContain('지수 · 하린 내리기')
  expect(html).toContain('박은정 태우기')
  expect(html).not.toContain('지수 · 하린 태우기')
})

test('같은 층에서 하차하면 대기자 목록과 문 앞 전신 이미지가 다시 표시된다', () => {
  const boarded: State = { ...state, floor: 80, phase: 'boarding', aboard: ['family'] }
  const removed = gameReducer(boarded, { type: 'toggle', id: 'family' })
  const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={removed} onDepart={noop}>
    <Boarding state={removed} onToggle={noop} />
  </FloorControl>)
  expect(html).toContain('지수 · 하린 태우기')
  expect(html).toContain('door-character-full')
  expect(html).not.toContain('지수 · 하린 내리기')
  expect(html).not.toContain('남겨진 사람')
})

test('숫자 조작판은 다음 층만 확인하며 과적 상태에서는 출발을 막는다', () => {
  expect(canConfirmFloor('', 80, false)).toBe(true)
  expect(canConfirmFloor('80', 80, false)).toBe(true)
  expect(canConfirmFloor('75', 80, false)).toBe(false)
  expect(canConfirmFloor('80', 80, true)).toBe(false)
  const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...state, floor: 80, phase: 'boarding', durability: 15, aboard: ['family', 'doctor'] }} onDepart={noop} />)
  expect(html).toContain('/images/backgrounds/ele_front.png')
  expect(html).toContain('B60')
  expect(html).toContain('aria-label="엘리베이터 상태"')
  expect(html).toContain('190 / 180 kg')
  expect(html).toContain('aria-valuetext="190 kg, 허용 하중 180 kg, 허용 하중 초과"')
  expect(html).toMatch(/aria-label="OK 출발" disabled/)
})

test('B100 도입부는 빈 승강기의 닫힌 문과 출발 버튼을 표시한다', () => {
  const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...state, phase: 'intro' }} onDepart={noop}><Intro /></FloorControl>)
  expect(html).toContain('/images/backgrounds/B100.png')
  expect(html).toContain('data-doors-open="false"')
  expect(html).toContain('aria-label="OK 출발"')
  expect(html).not.toContain('door-character')
  expect(html).toContain('B100.png')
  expect(html).toContain('핵전쟁 이후')
  expect(html).toMatch(/최대 .*5.*번 질문/)
  expect(html).toContain('OK 버튼을 눌러 운행을 시작하세요')
})

test('조작 화면과 주변 보기에서 같은 층수와 입력값을 메인 표시창에 표시한다', () => {
  const intro: State = { ...state, phase: 'intro' }
  for (const [input, expected] of [['', 'B100.png'], ['8', '<strong>8</strong>'], ['80', 'B80.png']] as const) {
    const control = renderToStaticMarkup(<FloorControl state={intro} input={input} onInput={noop} onDepart={noop} />)
    const cabin = renderToStaticMarkup(<Cabin360 cubeRef={null} state={intro} input={input} onReturn={noop} />)
    for (const html of [control, cabin]) {
      expect(html).toContain(expected)
      expect(html).not.toContain('floor-control-input')
    }
  }
  const moving: State = { ...intro, phase: 'transit', fromFloor: 100, floor: 80 }
  const cabin = renderToStaticMarkup(<Cabin360 cubeRef={null} state={moving} input="" />)
  expect(cabin).toContain('B100.png')
  const passing = renderToStaticMarkup(<Cabin360 cubeRef={null} state={moving} input="" travelFloor={91} />)
  expect(passing).toContain('<strong>B91</strong>')
  const arrived = renderToStaticMarkup(<Cabin360 cubeRef={null} state={moving} input="" travelFloor={80} />)
  expect(arrived).toContain('B80.png')
})

test('모든 층의 이동 효과는 전용 승강로 이미지를 사용한다', () => {
  expect(existsSync('public/images/backgrounds/ele_shaft.png')).toBe(true)
  for (let index = 0; index < floors.length - 1; index++) {
    const moving: State = { ...state, phase: 'transit', fromFloor: floors[index], floor: floors[index + 1] }
    const control = renderToStaticMarkup(<FloorControl state={moving} input="" onInput={noop} onDepart={noop} />)
    const cabin = renderToStaticMarkup(<Cabin360 cubeRef={null} state={moving} input="" />)
    expect(control.match(/class="travel-shaft"/g)).toHaveLength(2)
    for (const html of [control, cabin]) {
      expect(html).toContain('--shaft-wall:url(&#x27;/images/backgrounds/ele_shaft.png&#x27;)')
    }
  }
})

test('도착 직후 원본 승강기 전체 화면을 사용하고 면담 중 출발 버튼을 숨긴다', () => {
  const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...state, floor: 80, phase: 'profiles' }} onDepart={noop} />)
  expect(html).toContain('/images/backgrounds/ele_front.png')
  expect(html).not.toContain('/images/ui/elevator-panel.png')
  expect(html).toContain('/images/backgrounds/B80.png')
  expect(html).toContain('data-doors-open="true"')
  expect(html).toContain('data-focus="false"')
  expect(html).not.toContain('OK 출발')
})

test('모든 정차층에서 같은 이름의 배경과 층 표시 에셋을 사용한다', () => {
  for (const floor of floors) {
    const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...state, floor, phase: 'profiles' }} onDepart={noop} />)
    const backgroundPath = `/images/backgrounds/${floor === 1 ? '1층' : `B${floor}`}.png`
    const displayPath = `/images/ui/floor-displays/destination/${floor === 1 ? '1F' : `B${floor}`}.png`
    expect(html).toContain(backgroundPath)
    expect(html).toContain(displayPath)
    expect(existsSync(`public${backgroundPath}`)).toBe(true)
    expect(existsSync(`public${displayPath}`)).toBe(true)
  }
  const ending = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...state, floor: 1, phase: 'ending' }} onDepart={noop} />)
  expect(ending).toContain('/images/backgrounds/1-end.png')
})

test('면담 단계에서만 캐릭터 집중 연출을 활성화한다', () => {
  const interview = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...state, floor: 80, phase: 'interview' }} onDepart={noop} />)
  const boarding = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...state, floor: 80, phase: 'boarding' }} onDepart={noop} />)
  expect(interview).toContain('data-focus="true"')
  expect(interview).toContain('family-bust.png')
  expect(boarding).toContain('data-focus="false"')
})

test('케이블 손상과 최종 선택은 실제 허용 하중 및 강제 출발을 보여 준다', () => {
  const final: State = { ...state, phase: 'final', floor: 10, durability: 30, aboard: ['family', 'doctor', 'elder'] }
  const cable = renderToStaticMarkup(<CableEvent state={{ ...final, phase: 'cable', floor: 40, fromFloor: 50, cableDamaged: true }} onNext={noop} />)
  expect(cable).toContain('240')
  expect(cable).toContain('B50 → B40')
  expect(cable).toContain('운행 계속')
  const overloaded = renderToStaticMarkup(<FinalChoice state={final} onToggle={noop} onDepart={noop} />)
  expect(overloaded).toContain('5 kg 초과')
  expect(overloaded).toContain('하중 초과 강제 출발')
  const boarding = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...final, phase: 'boarding' }} onDepart={noop} />)
  expect(boarding).toContain('aria-label="OK 최종 선택"')
  expect(boarding).not.toMatch(/aria-label="OK 최종 선택" disabled/)
  const safe = renderToStaticMarkup(
    <FinalChoice state={{ ...final, aboard: ['family', 'doctor'] }} onToggle={noop} onDepart={noop} />,
  )
  expect(safe).not.toContain('하중 초과 강제 출발')
})

test('세 엔딩을 다른 결과로 보여 주고 만수의 동행에 따라 출구 안내가 바뀐다', () => {
  const safe = renderToStaticMarkup(<Ending state={{ ...state, phase: 'ending', floor: 1 }} onRestart={noop} />)
  const crash = renderToStaticMarkup(
    <Ending state={{ ...state, phase: 'ending', floor: 10, durability: 15, aboard: ['family', 'doctor'] }} onRestart={noop} />,
  )
  expect(safe).toContain('무사 도착')
  expect(safe).toContain('도면 없이 출구')
  const guided = renderToStaticMarkup(<Ending state={{ ...state, phase: 'ending', floor: 1, aboard: ['elder'] }} onRestart={noop} />)
  expect(guided).toContain('도면을 펼쳐 일행을 비상 통로로 안내했다')
  expect(guided).not.toContain('도면 없이 출구')
  expect(crash).toContain('추락')
  const greed = renderToStaticMarkup(<Ending state={{ ...state, phase: 'ending', floor: 20, greed: true }} onRestart={noop} />)
  expect(greed).toContain('욕심')
  expect(greed).toContain('아빠, 방금 올라간 거 맞지?')
})

test('동반 하차 예정이면 두식의 대사가 먼저 보이며 과적 상태에서도 일반 출발을 확정할 수 있다', () => {
  const b20: State = {
    ...state, floor: 20, phase: 'boarding', durability: 70, cableDamaged: true,
    aboard: ['family', 'doctor', 'mechanic', 'elder', 'criminal'],
  }
  const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={b20} onDepart={noop}><Boarding state={b20} onToggle={noop} /></FloorControl>)
  expect(html).toContain('유진이 남으면 나도 남겠소')
  expect(html).not.toMatch(/aria-label="OK 출발" disabled/)
  const final: State = { ...b20, floor: 10, phase: 'final', left: ['yujin'] }
  const finalHtml = renderToStaticMarkup(<FinalChoice state={final} onToggle={noop} onDepart={noop} />)
  expect(finalHtml).toContain('유진이 남으면 나도 남겠소')
  expect(finalHtml).not.toContain('하중 초과 강제 출발')
  const falling = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={{ ...b20, phase: 'falling', greed: true }} onDepart={noop} />)
  expect(falling).toContain('greed-farewell-father')
  expect(falling).toContain('greed-farewell-daughter')
  expect(falling).toContain('ele_shaft.png')
  expect(falling).not.toContain('OK 출발')
})

test('일반 과적 추락은 두식과 유진의 작별 장면 없이 승강로를 보여 준다', () => {
  const falling: State = { ...state, floor: 10, phase: 'falling', greed: false }
  const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={falling} onDepart={noop} />)
  expect(html).toContain('ele_shaft.png')
  expect(html).not.toContain('greed-farewell')
  expect(html).not.toContain('OK 출발')
})

test('첫 하차 장면에서 각 인물의 뒷모습 파일을 사용한다', () => {
  for (const id of Object.keys(weights) as (keyof typeof weights)[]) {
    const aboard: State = { ...state, phase: 'boarding', aboard: [id] }
    const motion = passengerMotion(aboard, { type: 'toggle', id }, new Set())
    const html = renderToStaticMarkup(<FloorControl input="" onInput={noop} state={aboard} motion={motion} onDepart={noop} />)
    const path = `/images/characters/${id}-back.png`
    expect(html).toContain(path)
    expect(existsSync(`public${path}`)).toBe(true)
  }
})
