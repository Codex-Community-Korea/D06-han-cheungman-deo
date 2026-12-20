import type { State } from '../types'
import { capacity } from '../game/load'
import { eventText } from '../data/events'

export function CableEvent({ state, onNext }: { state: State; onNext: () => void }) {
  return (
    <section className="phase-panel event-panel">
      <p className="terminal-label warning">{eventText.cable.warning} · B{state.fromFloor} → B{state.floor}</p>
      <h2>{eventText.cable.title}</h2>
      <p className="event-value">{capacity(state)} <small>kg</small></p>
      <p>{eventText.cable.description}</p>
      {state.aboard.includes('mechanic') && <p>{eventText.cable.mechanic}</p>}
      <div className="actions"><button className="primary" onClick={onNext}>운행 계속</button></div>
    </section>
  )
}
