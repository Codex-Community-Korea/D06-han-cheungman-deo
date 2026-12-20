import type { State } from '../types'
import { capacity, currentLoad } from '../game/load'
import { ElevatorHud } from './elevator-hud/ElevatorHud'

export function GameHud({ state }: { state: State }) {
  return <ElevatorHud durability={state.durability} loadKg={currentLoad(state)} capacityKg={capacity(state)} />
}
