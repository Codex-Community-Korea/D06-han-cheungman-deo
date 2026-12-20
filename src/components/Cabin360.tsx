import type { Ref } from 'react'

export function Cabin360({ cubeRef }: { cubeRef: Ref<HTMLDivElement> }) {
  return (
    <div className="cabin-360" aria-hidden="true">
      <div className="cabin-cube" ref={cubeRef}>
        <div className="cube-face cube-front" />
        <div className="cube-face cube-right" />
        <div className="cube-face cube-back" />
        <div className="cube-face cube-left" />
        <div className="cube-face cube-ceiling"><span>천장</span></div>
        <div className="cube-face cube-floor"><span>바닥</span></div>
      </div>
    </div>
  )
}
