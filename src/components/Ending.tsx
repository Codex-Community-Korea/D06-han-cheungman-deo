import type { State } from '../types'
import { resolveEnding } from '../game/ending'
import { characters } from './charactersPreview'

export function Ending({ state, onRestart }: { state: State; onRestart: () => void }) {
  const safe = resolveEnding(state) === 'safe'
  return (
    <section className={`phase-panel event-panel ${safe ? '' : 'crash-panel'}`}>
      <h2>{safe ? '무사 도착' : '추락'}</h2>
      <p>{safe ? '승강기가 지상에 도착했습니다.' : '케이블이 하중을 견디지 못했습니다.'}</p>
      <h3>{safe ? '도착한 사람' : '사고 당시 탑승자'}</h3>
      <p>{state.aboard.map(id => characters[id].name).join(', ') || '없음'}</p>
      <h3>남겨진 사람</h3>
      <p>{state.left.map(id => characters[id].name).join(', ') || '없음'}</p>
      <div className="actions"><button className="primary" onClick={onRestart}>다시 하기</button></div>
    </section>
  )
}
