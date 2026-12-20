import type { State } from '../types'
import { capacity, currentLoad } from '../game/load'
import { floors } from '../game/roster'

export function GameHud({ state }: { state: State }) {
  const limit = capacity(state)
  const load = currentLoad(state)
  const over = load > limit

  return (
    <header className="game-hud">
      <div className="floor-indicator">
        <span className="terminal-label">{state.phase === 'transit' ? '목적 층' : '현재 층'}</span>
        <strong>{state.floor === 1 ? '1F' : `B${state.floor}`}</strong>
      </div>
      <ol className="floor-track" aria-label="이동 경로">
        {floors.map(floor => (
          <li key={floor} aria-current={floor === state.floor ? 'step' : undefined}>
            {floor === 1 ? '1F' : `B${floor}`}
          </li>
        ))}
      </ol>
      <div className={`gauge ${over ? 'warning' : ''}`}>
        <div className="gauge-label"><span>하중</span><strong>{load} / {limit} kg</strong></div>
        <meter className="load-meter" min={0} max={Math.max(limit, load)} value={load} aria-label="현재 하중" />
      </div>
      <div className="gauge">
        <div className="gauge-label"><span>내구도</span><strong>{state.durability}%</strong></div>
        <meter min={0} max={100} value={state.durability} aria-label="케이블 내구도" />
      </div>
    </header>
  )
}
