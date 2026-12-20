import type { State } from '../types'
import { weights } from './roster'

export function currentLoad(state: State): number {
  return state.aboard.reduce((total, id) => total + weights[id], 0)
}

export function capacity(state: State): number {
  return 120 + 4 * state.durability
}

export function canDepart(state: State): boolean {
  return currentLoad(state) <= capacity(state)
}
