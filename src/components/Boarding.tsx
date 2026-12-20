import type { Id, State } from '../types'
import { waitingPassengers } from '../game/reducer'
import { canDepart, mechanicWillFollow } from '../game/load'
import { weights } from '../game/roster'
import { characters } from '../data/characters'

type Props = {
  state: State
  onToggle: (id: Id) => void
}

export function PassengerList({ ids, aboard, onToggle }: {
  ids: Id[]
  aboard: boolean
  onToggle: (id: Id) => void
}) {
  return (
    <ul className="passenger-list">
      {ids.length === 0 && <li className="muted">없음</li>}
      {ids.map(id => (
        <li key={id}>
          <span>{characters[id].name}<small>{weights[id]} kg</small></span>
          <button className={aboard ? 'secondary' : ''} onClick={() => onToggle(id)}
            aria-label={`${characters[id].name} ${aboard ? '내리기' : '태우기'}`}>
            {aboard ? '내리기' : '태우기'}
          </button>
        </li>
      ))}
    </ul>
  )
}

export function LeftPassengers({ state }: { state: State }) {
  return state.left.length > 0 && <p className="muted">남겨진 사람 · {state.left.map(id => characters[id].name).join(', ')}</p>
}

export function DepartureDialogue({ state }: { state: State }) {
  const follows = mechanicWillFollow(state)
  const reunited = state.floor === 20 && state.aboard.includes('mechanic') && state.aboard.includes('yujin')
  const elderLeaving = state.disembarked.includes('elder') || (state.floor === 20 && !state.aboard.includes('elder'))
  if (!follows && !reunited && !elderLeaving) return null
  return (
    <div className="departure-dialogue" role="status">
      {follows && <>
        <p><strong>강두식</strong> 유진이 남으면 나도 남겠소. 그날은 저 애 앞에서 문을 닫았지. 이번엔 같이 있을 거요.</p>
        <p><strong>강유진</strong> 그러면 아빠도 못 올라가잖아.</p>
        <p><strong>강두식</strong> 알아. 그건 내가 정한 거야.</p>
      </>}
      {reunited && <>
        <p><strong>강유진</strong> 올라가면 왜 그날 문을 닫았는지 얘기해 줘.</p>
        <p><strong>강두식</strong> 그래. 이번엔 내가 말하마.</p>
      </>}
      {elderLeaving && <>
        <p><strong>오만수</strong> 1층 문이 열려 있으면 다행이오. 닫혀 있으면, 무리해서 들어가진 마시오.</p>
        <p>만수는 도면을 접어 자기 손에 쥔 채 남는다.</p>
      </>}
    </div>
  )
}

export function Boarding({ state, onToggle }: Props) {
  return (
    <section className="phase-panel">
      <h2>탑승 선택</h2>
      <p className="muted">출발 전에는 내린 사람을 다시 태울 수 있습니다.</p>
      <div className="passenger-columns">
        <div><h3>대기자</h3><PassengerList ids={waitingPassengers(state)} aboard={false} onToggle={onToggle} /></div>
        <div><h3>탑승 중</h3><PassengerList ids={state.aboard} aboard onToggle={onToggle} /></div>
      </div>
      <LeftPassengers state={state} />
      <DepartureDialogue state={state} />
      {!mechanicWillFollow(state) && !canDepart(state) && <p className="notice" role="alert">허용 하중 초과. 탑승자를 내려야 합니다.</p>}
    </section>
  )
}
