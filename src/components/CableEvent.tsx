import type { State } from '../types'
import { capacity } from '../game/load'

export function CableEvent({ state, onNext }: { state: State; onNext: () => void }) {
  return (
    <section className="phase-panel event-panel">
      <p className="terminal-label warning">비상 경보 · 케이블 이상</p>
      <h2>케이블 손상</h2>
      <p className="event-value">{capacity(state)} <small>kg</small></p>
      <p>허용 하중이 감소했습니다. 지상에 도달하려면 탑승자를 결정해야 합니다.</p>
      {state.aboard.includes('mechanic') && <p>정비공이 케이블을 임시 수리했습니다. 하차하면 수리 효과가 사라집니다.</p>}
      <div className="actions"><button className="primary" onClick={onNext}>최종 선택</button></div>
    </section>
  )
}
