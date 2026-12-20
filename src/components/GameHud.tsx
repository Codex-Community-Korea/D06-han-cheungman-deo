import type { State } from '../types'
import { capacity, currentLoad } from '../game/load'

export function GameHud({ state }: { state: State }) {
  const limit = capacity(state)
  const load = currentLoad(state)
  const over = load > limit

  return (
    <aside className="status-hud" aria-label="승강기 하중과 내구도">
      <div className={`gauge ${over ? 'warning' : ''}`}>
        <div className="gauge-label"><span>하중</span><strong>{load} / {limit} kg</strong></div>
        <meter className="load-meter" min={0} max={Math.max(limit, load)} value={load} aria-label="현재 하중" />
      </div>
      <div className="gauge">
        <div className="gauge-label"><span>내구도</span><strong>{state.durability}%</strong></div>
        <meter min={0} max={100} value={state.durability} aria-label="케이블 내구도" />
      </div>
    </aside>
  )
}
