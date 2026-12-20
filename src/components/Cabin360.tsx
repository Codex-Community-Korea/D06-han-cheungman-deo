import type { CSSProperties, Ref } from 'react'
import type { State } from '../types'
import { floorBackground } from '../game/roster'
import { FloorDisplay } from './FloorDisplay'

export function Cabin360({ cubeRef, state, input, travelFloor, onReturn }: {
  cubeRef: Ref<HTMLDivElement>
  state: State
  input: string
  travelFloor?: number
  onReturn?: () => void
}) {
  return (
    <div className="cabin-360" aria-hidden={!onReturn}>
      <div className="cabin-cube" ref={cubeRef}>
        <div className="cube-face cube-front" style={state.phase === 'transit' ? { '--shaft-wall': `url('${floorBackground(state.fromFloor ?? state.floor)}')` } as CSSProperties : undefined}>
          <FloorDisplay state={state} input={input} travelFloor={travelFloor} />
          {onReturn && <button className="camera-controls" type="button" onClick={onReturn}
            onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}>조작 화면으로 돌아가기</button>}
        </div>
        <div className="cube-face cube-right" />
        <div className="cube-face cube-back" />
        <div className="cube-face cube-left" />
        <div className="cube-face cube-ceiling" />
        <div className="cube-face cube-floor" />
      </div>
    </div>
  )
}
