import type { Id, State } from '../types'
import { canDepart, capacity, currentLoad, mechanicWillFollow } from '../game/load'
import { DepartureDialogue, LeftPassengers, PassengerList } from './Boarding'

export function FinalChoice({ state, onToggle, onDepart }: {
  state: State
  onToggle: (id: Id) => void
  onDepart: (force?: boolean) => void
}) {
  const excess = currentLoad(state) - capacity(state)
  const safe = canDepart(state)
  const follows = mechanicWillFollow(state)
  return (
    <section className="phase-panel">
      <h2>최종 탑승 선택</h2>
      <p className="muted">이번 출발이 마지막입니다. 내린 사람은 돌아올 수 없습니다.</p>
      {!safe && !follows && <p className="notice" role="alert">{excess} kg 초과 · 하중을 줄여야 합니다.</p>}
      <h3>탑승 중</h3>
      <PassengerList ids={state.aboard} aboard onToggle={onToggle} />
      <LeftPassengers state={state} />
      <DepartureDialogue state={state} />
      {!safe && !follows && <div className="actions"><button className="danger" onClick={() => onDepart(true)}>하중 초과 강제 출발</button></div>}
    </section>
  )
}
