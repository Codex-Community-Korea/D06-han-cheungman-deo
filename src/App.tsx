import { useReducer } from 'react'
import type { FormEvent } from 'react'
import type { Id } from './types'
import { createInitialState, gameReducer, remainingQuestions, waitingPassengers } from './game/reducer'
import { canDepart, capacity, currentLoad } from './game/load'
import { resolveEnding } from './game/ending'
import { weights } from './game/roster'

const names: Record<Id, string> = {
  family: '지수 · 하린',
  doctor: '서미란',
  mechanic: '강두식',
  elder: '오만수',
  mother: '박은정',
  criminal: '최무혁',
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)
  const waiting = waitingPassengers(state)
  const next = () => dispatch({ type: 'next' })
  const depart = (force = false) => dispatch({
    type: 'depart',
    ambushRoll: import.meta.env.VITE_FORCE_AMBUSH === 'true' ? 0 : Math.random(),
    force,
  })

  function ask(event: FormEvent<HTMLFormElement>, id: Id) {
    event.preventDefault()
    const form = event.currentTarget
    const question = String(new FormData(form).get('question') ?? '')
    if (!question.trim()) return
    dispatch({ type: 'asked', characterId: id, question, reply: '지금은 답하기 어렵습니다.', revealed: false })
    form.reset()
  }

  return (
    <main>
      <h1>한 층만 더</h1>
      {state.phase === 'title' ? <button onClick={next}>게임 시작</button> : (
        <>
          <p role="status">{state.floor === 1 ? '1F' : `B${state.floor}`} · 하중 {currentLoad(state)} / {capacity(state)} kg · 내구도 {state.durability}%</p>
          {state.floor === 50 && state.ambushed && <p role="alert">습격 발생. 내구도가 15 감소했습니다.</p>}

          {state.phase === 'profiles' && (
            <section>
              <h2>대기자</h2>
              {waiting.map(id => <p key={id}>{names[id]} · {weights[id]} kg</p>)}
              {waiting.includes('criminal') && <p>최무혁을 노리는 사람이 있다는 소문이 들립니다.</p>}
              <button onClick={next}>면담으로</button>
            </section>
          )}

          {state.phase === 'interview' && (
            <section>
              <h2>면담</h2>
              <p>AI 연동 전 임시 응답</p>
              {waiting.map(id => (
                <form key={id} onSubmit={event => ask(event, id)}>
                  <h3>{names[id]} · 남은 질문 {remainingQuestions(state, id)}회</h3>
                  {state.chats[id].map((message, index) => (
                    <p key={index}>{message.role === 'user' ? '운전자' : names[id]}: {message.content}</p>
                  ))}
                  <input name="question" aria-label={`${names[id]}에게 질문`} maxLength={100} required disabled={!remainingQuestions(state, id)} />
                  <button disabled={!remainingQuestions(state, id)}>질문</button>
                </form>
              ))}
              <button onClick={next}>탑승 선택</button>
            </section>
          )}

          {(state.phase === 'boarding' || state.phase === 'final') && (
            <section>
              <h2>{state.phase === 'final' ? '최종 탑승 선택' : '탑승 선택'}</h2>
              <h3>탑승 중</h3>
              {state.aboard.map(id => (
                <button key={id} onClick={() => dispatch({ type: 'toggle', id })}>{names[id]} 내리기 ({weights[id]} kg)</button>
              ))}
              {state.phase === 'boarding' && (
                <>
                  <h3>대기자</h3>
                  {waiting.map(id => (
                    <button key={id} onClick={() => dispatch({ type: 'toggle', id })}>{names[id]} 태우기 ({weights[id]} kg)</button>
                  ))}
                </>
              )}
              {state.left.length > 0 && <p>남겨진 사람: {state.left.map(id => names[id]).join(', ')}</p>}
              {!canDepart(state) && <p role="alert">허용 하중을 초과했습니다.</p>}
              <button onClick={() => depart()} disabled={!canDepart(state)}>출발</button>
              {state.phase === 'final' && !canDepart(state) && <button onClick={() => depart(true)}>강제 출발</button>}
            </section>
          )}

          {state.phase === 'cable' && (
            <section>
              <h2>케이블 손상</h2>
              <p>허용 하중이 줄었습니다. 탑승자를 선택하세요.</p>
              <button onClick={next}>최종 선택</button>
            </section>
          )}

          {state.phase === 'ending' && (
            <section>
              <h2>{resolveEnding(state) === 'safe' ? '무사 도착' : '추락'}</h2>
              <button onClick={() => dispatch({ type: 'restart' })}>다시 하기</button>
            </section>
          )}
        </>
      )}
    </main>
  )
}
