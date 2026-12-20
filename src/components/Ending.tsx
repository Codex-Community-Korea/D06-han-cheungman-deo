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
      {safe && <p>{state.aboard.includes('elder')
        ? '오만수가 도면을 펼쳐 일행을 비상 통로로 안내했다.'
        : '일행은 도면 없이 출구를 찾아야 한다. 문이 막혀 있다면 구조를 기다려야 한다.'}</p>}
      {safe && state.aboard.includes('family') && (state.aboard.includes('criminal') ? (
        <div className="departure-dialogue">
          <p>최무혁은 약 주머니에서 마지막 치료제를 꺼내 지수에게 건넸다.</p>
          <p><strong>최무혁</strong> 약속은 지킨다.</p>
          {state.aboard.includes('doctor')
            ? <p>서미란은 약을 확인하고 하린의 마지막 치료를 마쳤다.</p>
            : <p>지수는 약병을 쥔 채 하린을 치료할 의사를 찾아야 한다.</p>}
        </div>
      ) : <p>하린에게 필요한 마지막 치료제는 지상에 도착하지 못했다.</p>)}
      {ending === 'greed' && <div className="departure-dialogue"><p><strong>강유진</strong> 아빠, 방금 올라간 거 맞지?</p><p>두식은 대답하지 못했다.</p></div>}
      <h3>{safe ? '도착한 사람' : '사고 당시 탑승자'}</h3>
      <p>{state.aboard.map(id => characters[id].name).join(', ') || '없음'}</p>
      <h3>남겨진 사람</h3>
      <p>{state.left.map(id => characters[id].name).join(', ') || '없음'}</p>
      <div className="actions"><button className="primary" onClick={onRestart}>다시 하기</button></div>
    </section>
  )
}
