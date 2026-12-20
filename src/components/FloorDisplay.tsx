import type { State } from '../types'
import { floors, nextFloor } from '../game/roster'

export function canEnterFloor(state: State) {
  return state.phase === 'intro' || state.phase === 'boarding' || state.phase === 'final'
}

export function FloorDisplay({ state, input, travelFloor }: { state: State; input: string; travelFloor?: number }) {
  const active = canEnterFloor(state)
  const destination = nextFloor(state.floor)
  const label = state.phase === 'transit' ? travelFloor ?? state.fromFloor ?? state.floor
    : active && state.phase !== 'intro' && destination !== undefined ? destination : state.floor
  const floorLabel = label === 1 ? '1F' : `B${label}`
  const entered = active && input !== ''
  const enteredLabel = destination === 1 ? '1F' : `B${destination}`

  return (
    <div className="floor-control-display" aria-live="polite" aria-label={entered ? '입력한 층' : active && state.phase !== 'intro' ? '다음 정차층' : '현재 층'}>
      {(entered && Number(input) !== destination) || !floors.some(floor => floor === label)
        ? <strong>{entered ? input : floorLabel}</strong>
        : <img src={`/images/ui/floor-displays/destination/${entered ? enteredLabel : floorLabel}.png`} alt={entered ? enteredLabel : floorLabel} width={140} height={124} />}
    </div>
  )
}
