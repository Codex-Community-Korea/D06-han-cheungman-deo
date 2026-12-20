import type { State } from '../types'
import { resolveEnding } from '../game/ending'
import { characters } from '../data/characters'
import { endingText } from '../data/endings'

export function Ending({ state, onRestart }: { state: State; onRestart: () => void }) {
  const ending = resolveEnding(state)
  const safe = ending === 'safe'
  return (
    <section className={`phase-panel event-panel ${safe ? '' : 'crash-panel'}`}>
      <h2>{endingText[ending].title}</h2>
      <p>{endingText[ending].description}</p>
      <h3>{safe ? '도착한 사람' : '사고 당시 탑승자'}</h3>
      <p>{state.aboard.map(id => characters[id].name).join(', ') || '없음'}</p>
      <h3>남겨진 사람</h3>
      <p>{state.left.map(id => characters[id].name).join(', ') || '없음'}</p>
      <div className="actions"><button className="primary" onClick={onRestart}>다시 하기</button></div>
    </section>
  )
}
