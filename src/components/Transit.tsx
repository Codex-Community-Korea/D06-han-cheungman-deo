import type { State } from '../types'

function floorLabel(floor: State['floor'] | null) {
  return floor === 1 ? '1F' : `B${floor}`
}

export function Transit({ state }: { state: State }) {
  return (
    <section className="phase-panel event-panel" role="status">
      <p className="terminal-label">승강기 이동 중 · 문 닫힘</p>
      <h2>{floorLabel(state.fromFloor)} → {floorLabel(state.floor)}</h2>
      <div className="transit-progress" aria-hidden="true"><span /></div>
      <p>다음 층으로 이동하고 있습니다.</p>
    </section>
  )
}
