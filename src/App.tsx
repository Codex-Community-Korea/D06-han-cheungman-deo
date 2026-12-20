import { useEffect, useReducer, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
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
import { Cabin360 } from './components/Cabin360'
import { advanceCamera, cameraViewAt, canLookAround, FRONT_VIEW } from './game/camera'

const previewChat: ChatClient = async () => ({ reply: '지금은 답하기 어렵습니다.', revealed: false })

export default function App({ requestChat = previewChat, cameraPreview = false }: {
  requestChat?: ChatClient
  cameraPreview?: boolean
} = {}) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)
  const [looking, setLooking] = useState(false)
  const cube = useRef<HTMLDivElement>(null)
  const currentView = useRef(FRONT_VIEW)
  const targetView = useRef(FRONT_VIEW)
  const frame = useRef<number | null>(null)
  const canLook = cameraPreview || canLookAround(state.phase)

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  function paintView(view: typeof FRONT_VIEW) {
    currentView.current = view
    if (cube.current) cube.current.style.transform =
      `translateZ(var(--cabin-perspective)) rotateX(${-view.pitch}deg) rotateY(${view.yaw}deg)`
  }

  function resetView() {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    targetView.current = FRONT_VIEW
    paintView(FRONT_VIEW)
  }

  function animateView() {
    const target = targetView.current
    const view = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      ? target : advanceCamera(currentView.current, target)
    paintView(view)
    frame.current = view.yaw === target.yaw && view.pitch === target.pitch
      ? null : requestAnimationFrame(animateView)
  }

  const next = () => {
    resetView()
    dispatch({ type: 'next' })
  }
  const toggle = (id: Id) => dispatch({ type: 'toggle', id })
  const depart = (force = false) => {
    resetView()
    setLooking(false)
    dispatch({ type: 'depart', ambushRoll: import.meta.env.VITE_FORCE_AMBUSH === 'true' ? 0 : Math.random(), force })
  }
  const answer = (id: Id, question: string, response: ChatResponse) => dispatch({
    type: 'asked', characterId: id, question, ...response,
  })

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (!canLook || event.pointerType !== 'mouse') return
    targetView.current = cameraViewAt(event.clientX, event.clientY, window.innerWidth, window.innerHeight)
    if (frame.current === null) frame.current = requestAnimationFrame(animateView)
  }

  return (
    <main className="game-shell" data-phase={cameraPreview ? 'camera-preview' : state.phase} data-looking={looking || cameraPreview}
      onPointerMove={handlePointerMove}>
      <Cabin360 cubeRef={cube} />
      {canLook && !cameraPreview && (
        <div className="camera-controls">
          <button type="button" onClick={() => setLooking(!looking)} aria-pressed={looking}>
            {looking ? '조작 화면으로 돌아가기' : '주변 보기'}
          </button>
        </div>
      )}
      <div className="terminal" hidden={looking || cameraPreview}>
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
