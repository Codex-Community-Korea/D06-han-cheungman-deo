import type { State } from '../types'
import { waitingPassengers } from '../game/reducer'
import { weights } from '../game/roster'
import { characterOpeningLines, characters } from '../data/characters'
import { eventText } from '../data/events'
import { Portrait } from './Portrait'

export function Profiles({ state }: { state: State }) {
  const waiting = waitingPassengers(state)

  return (
    <section className="phase-panel arrival-panel">
      <h2>B{state.floor} 도착 · 문 열림</h2>
      <ul className="character-grid">
        {waiting.map(id => (
          <li className="character-card" key={id}>
            <Portrait id={id} />
            <div className="card-body">
              <h3>{characters[id].name}</h3>
              <p className="muted">{characters[id].role} · {weights[id]} kg</p>
              <p>{characters[id].introduction}</p>
              <p>{characters[id].clue}</p>
              {characterOpeningLines(state, id).map((line, index) => <blockquote key={index}>{line.speaker} “{line.text}”</blockquote>)}
            </div>
          </li>
        ))}
      </ul>
      {waiting.includes('criminal') && <p className="notice">{eventText.criminalWarning}</p>}
      <div className="door-assembly" aria-hidden="true"><span /><span /></div>
    </section>
  )
}
