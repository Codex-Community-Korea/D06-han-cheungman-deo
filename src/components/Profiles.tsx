import type { State } from '../types'
import { waitingPassengers } from '../game/reducer'
import { weights } from '../game/roster'
import { characters } from './charactersPreview'
import { Portrait } from './Portrait'

export function Profiles({ state, onNext }: { state: State; onNext: () => void }) {
  const waiting = waitingPassengers(state)

  return (
    <section className="phase-panel">
      <h2>이번 층 대기자</h2>
      <ul className="character-grid">
        {waiting.map(id => (
          <li className="character-card" key={id}>
            <Portrait id={id} />
            <div className="card-body">
              <h3>{characters[id].name}</h3>
              <p className="muted">{characters[id].role} · {weights[id]} kg</p>
              <p>{characters[id].clue}</p>
              <blockquote>“{characters[id].greeting}”</blockquote>
            </div>
          </li>
        ))}
      </ul>
      {waiting.includes('criminal') && <p className="notice">최무혁을 노리는 사람이 있다는 소문이 들립니다.</p>}
      <div className="actions"><button className="primary" onClick={onNext}>면담 시작</button></div>
    </section>
  )
}
