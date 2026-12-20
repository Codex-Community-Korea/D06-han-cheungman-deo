import type { Ref } from 'react'

export function Cabin360({ cubeRef }: { cubeRef: Ref<HTMLDivElement> }) {
  return (
    <div className="cabin-360" aria-hidden="true">
      <div className="cabin-cube" ref={cubeRef}>
        <div className="cube-face cube-front" />
        <div className="cube-face cube-right"><span>우측</span></div>
        <div className="cube-face cube-back"><span>후방 승객실</span></div>
        <div className="cube-face cube-left"><span>좌측</span></div>
        <div className="cube-face cube-ceiling"><span>천장</span></div>
        <div className="cube-face cube-floor"><span>바닥</span></div>
      </div>
    </div>
  )
}
