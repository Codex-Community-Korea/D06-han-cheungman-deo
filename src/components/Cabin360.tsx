import type { Ref } from 'react'

export function Cabin360({ cubeRef, onReturn }: {
  cubeRef: Ref<HTMLDivElement>
  onReturn?: () => void
}) {
  return (
    <div className="cabin-360" aria-hidden={!onReturn}>
      <div className="cabin-cube" ref={cubeRef}>
        <div className="cube-face cube-front">
          {onReturn && <button className="camera-controls" type="button" onClick={onReturn}
            onPointerDown={event => event.currentTarget.setPointerCapture(event.pointerId)}>조작 화면으로 돌아가기</button>}
        </div>
        <div className="cube-face cube-right" />
        <div className="cube-face cube-back" />
        <div className="cube-face cube-left" />
        <div className="cube-face cube-ceiling"><span>천장</span></div>
        <div className="cube-face cube-floor"><span>바닥</span></div>
      </div>
    </div>
  )
}
