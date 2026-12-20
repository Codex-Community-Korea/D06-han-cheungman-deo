import type { Id, State } from '../types'
import { canDepart, capacity, currentLoad } from '../game/load'
import { LeftPassengers, PassengerList } from './Boarding'
import { FloorControl } from './FloorControl'

export function FinalChoice({ state, onToggle, onDepart }: {
  state: State
  onToggle: (id: Id) => void
  onDepart: (force?: boolean) => void
}) {
  const excess = currentLoad(state) - capacity(state)
  const safe = canDepart(state)
  return (
    <section className="phase-panel">
      <h2>최종 탑승 선택</h2>
      <p className="muted">이번 출발이 마지막입니다. 내린 사람은 돌아올 수 없습니다.</p>
      {!safe && <p className="notice" role="alert">{excess} kg 초과 · 하중을 줄여야 합니다.</p>}
      <h3>탑승 중</h3>
      <PassengerList ids={state.aboard} aboard onToggle={onToggle} />
      <LeftPassengers state={state} />
      <div className="actions final-actions">
        <FloorControl floor={state.floor} disabled={!safe} onDepart={() => onDepart()} />
        {!safe && <button className="danger" onClick={() => onDepart(true)}>하중 초과 강제 출발</button>}
      </div>
    </section>
  )
}
