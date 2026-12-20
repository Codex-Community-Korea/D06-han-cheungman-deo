import type { State } from '../types'
import { canDepart } from './load'

export type Ending = 'safe' | 'crash'

export function resolveEnding(state: State): Ending {
  return canDepart(state) ? 'safe' : 'crash'
}
