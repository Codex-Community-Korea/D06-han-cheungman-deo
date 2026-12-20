import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import type { ChatResponse, Id } from './types'
import { createInitialState, gameReducer, interviewTarget } from './game/reducer'
import { Title } from './components/Title'
import { Intro } from './components/Intro'
import { Interview } from './components/Interview'
import type { ChatClient } from './ai/client'
import { previewChat } from './ai/fallback'
import { eventText } from './data/events'
import { AMBUSH_FLOOR } from './game/roster'
import { Boarding } from './components/Boarding'
import { CableEvent } from './components/CableEvent'
import { FinalChoice } from './components/FinalChoice'
import { Ending } from './components/Ending'
import { Cabin360 } from './components/Cabin360'
import { FloorControl } from './components/FloorControl'
import { advanceCamera, cameraViewAt, canLookAround, FRONT_VIEW } from './game/camera'
import { animateTransit } from './game/transit'
import { animatePassenger, passengerMotion } from './game/passengerMotion'
import type { PassengerMotion } from './game/passengerMotion'
import { useGameAudio } from './game/sound'

export default function App({ requestChat = previewChat, cameraPreview = false }: {
  requestChat?: ChatClient
  cameraPreview?: boolean
} = {}) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState)
  const [entry, setEntry] = useState({ floor: state.floor, value: '' })
  const input = entry.floor === state.floor ? entry.value : ''
  const [looking, setLooking] = useState(false)
  const [exited, setExited] = useState(false)
  const [travelFloor, setTravelFloor] = useState<number>()
  const shell = useRef<HTMLElement>(null)
  const cube = useRef<HTMLDivElement>(null)
  const currentView = useRef(FRONT_VIEW)
  const targetView = useRef(FRONT_VIEW)
  const frame = useRef<number | null>(null)
  const canLook = cameraPreview || canLookAround(state.phase)
  const seen = useRef(new Set<string>())
  const [motion, setMotion] = useState<PassengerMotion>()
  const [closing, setClosing] = useState(false)
  const play = useGameAudio(state.phase, !cameraPreview && !exited, closing)

  useLayoutEffect(() => {
    if (!motion || !shell.current) return
    return animatePassenger(shell.current, motion, () => play.current('step'), () => setClosing(true), () => {
      setClosing(false)
      setMotion(undefined)
      dispatch(motion.action)
    })
  }, [motion, play])

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
  }, [])

  const paintView = useCallback((view: typeof FRONT_VIEW) => {
    currentView.current = view
    if (cube.current) cube.current.style.transform =
      `translateZ(var(--cabin-perspective)) rotateX(${-view.pitch}deg) rotateY(${view.yaw}deg)`
  }, [])

  const resetView = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current)
    frame.current = null
    targetView.current = FRONT_VIEW
    paintView(FRONT_VIEW)
  }, [paintView])

  useEffect(() => {
    const duration = state.phase === 'transit' ? 1500 : state.phase === 'profiles' ? 1100 : state.phase === 'falling' ? 1800 : 0
    if (!duration) return
    const arrive = () => {
      resetView()
      setLooking(false)
      dispatch({ type: 'next' })
    }
    if (state.phase === 'transit' && state.fromFloor !== null && shell.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return animateTransit(shell.current, state.fromFloor, state.floor, setTravelFloor, arrive)
    }
    const timer = window.setTimeout(arrive, duration)
    return () => window.clearTimeout(timer)
  }, [state.phase, state.floor, state.fromFloor, resetView])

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
  function perform(action: PassengerMotion['action']) {
    if (motion) return
    const scene = passengerMotion(state, action, seen.current)
    if (scene) seen.current.add(scene.key)
    if (!scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) dispatch(action)
    else setMotion(scene)
  }
  const toggle = (id: Id) => perform({ type: 'toggle', id })
  const depart = (force = false) => {
    resetView()
    setLooking(false)
    setTravelFloor(state.floor)
    perform({ type: 'depart', ambushRoll: import.meta.env.VITE_FORCE_AMBUSH === 'true' ? 0 : Math.random(), force })
  }
  const answer = (id: Id, question: string, response: ChatResponse) => dispatch({
    type: 'asked', characterId: id, question, ...response,
  })

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (!canLook || (!looking && !cameraPreview) || event.pointerType !== 'mouse') return
    targetView.current = cameraViewAt(event.clientX, event.clientY, window.innerWidth, window.innerHeight)
    if (frame.current === null) frame.current = requestAnimationFrame(animateView)
  }

  if (exited) return <main className="exit-screen"><p>운행 시스템 종료</p></main>
  if (state.phase === 'title' && !cameraPreview) {
    return <Title onStart={next} onExit={() => {
      setExited(true)
      if (window.opener) window.close()
    }} />
  }

  return (
    <main ref={shell} className="game-shell" data-phase={cameraPreview ? 'camera-preview' : state.phase} data-looking={looking || cameraPreview} data-greed={state.greed}
      onPointerMove={handlePointerMove}>
      {(looking || cameraPreview) && <Cabin360 cubeRef={cube} state={state} input={input} travelFloor={travelFloor}
        onReturn={cameraPreview ? undefined : () => { resetView(); setLooking(false) }} />}
      {!cameraPreview && (
        <FloorControl state={state} motion={motion} closing={closing} input={input} travelFloor={travelFloor} onInput={value => setEntry({ floor: state.floor, value })} hidden={looking} onDepart={() => depart()}
          onLookAround={canLook ? () => { resetView(); setLooking(true) } : undefined}>
          {state.phase !== 'profiles' && state.phase !== 'transit' && state.phase !== 'falling' && <div className="game-overlay">
            {state.floor === AMBUSH_FLOOR && state.ambushed && state.phase !== 'ending' && <p className="notice" role="alert">{eventText.ambush}</p>}
            {state.phase === 'intro' && <Intro />}
            {state.phase === 'interview' && <Interview key={interviewTarget(state)} state={state} requestChat={requestChat} onAnswer={answer} onNext={next} preview={requestChat === previewChat} />}
            {state.phase === 'boarding' && <Boarding state={state} onToggle={toggle} />}
            {state.phase === 'cable' && <CableEvent state={state} onNext={next} />}
            {state.phase === 'final' && <FinalChoice state={state} onToggle={toggle} onDepart={depart} />}
            {state.phase === 'ending' && <Ending state={state} onRestart={() => { seen.current.clear(); setEntry({ floor: 100, value: '' }); setTravelFloor(undefined); dispatch({ type: 'restart' }) }} />}
          </div>}
        </FloorControl>
      )}
    </main>
  )
}
