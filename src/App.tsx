import { useReducer } from 'react'
import type { ChatResponse, Id } from './types'
import { createInitialState, gameReducer } from './game/reducer'
import { Title } from './components/Title'
import { GameHud } from './components/GameHud'
import { Profiles } from './components/Profiles'
import { Interview } from './components/Interview'
import type { ChatClient } from './components/Interview'
import { Boarding } from './components/Boarding'
import { CableEvent } from './components/CableEvent'
import { FinalChoice } from './components/FinalChoice'
import { Ending } from './components/Ending'

const previewChat: ChatClient = async () => ({ reply: '지금은 답하기 어렵습니다.', revealed: false })

export default function App({ requestChat = previewChat }: { requestChat?: ChatClient } = {}) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)
  const next = () => dispatch({ type: 'next' })
  const toggle = (id: Id) => dispatch({ type: 'toggle', id })
  const depart = (force = false) => dispatch({
    type: 'depart',
    ambushRoll: import.meta.env.VITE_FORCE_AMBUSH === 'true' ? 0 : Math.random(),
    force,
  })
  const answer = (id: Id, question: string, response: ChatResponse) => dispatch({
    type: 'asked', characterId: id, question, ...response,
  })

  return (
    <main className="game-shell" data-phase={state.phase}>
      <div className="cabin-background" aria-hidden="true" />
      <div className="terminal">
        {state.phase === 'title' ? <Title onStart={next} /> : (
          <>
            <GameHud state={state} />
            {state.floor === 50 && state.ambushed && <p className="notice" role="alert">습격 발생 · 내구도 15 감소</p>}
            {state.phase === 'profiles' && <Profiles state={state} onNext={next} />}
            {state.phase === 'interview' && <Interview state={state} requestChat={requestChat} onAnswer={answer} onNext={next} preview={requestChat === previewChat} />}
            {state.phase === 'boarding' && <Boarding state={state} onToggle={toggle} onDepart={() => depart()} />}
            {state.phase === 'cable' && <CableEvent state={state} onNext={next} />}
            {state.phase === 'final' && <FinalChoice state={state} onToggle={toggle} onDepart={depart} />}
            {state.phase === 'ending' && <Ending state={state} onRestart={() => dispatch({ type: 'restart' })} />}
          </>
        )}
      </div>
    </main>
  )
}
