import type { State } from '../types'
import { canDepart } from './load'

export type Ending = 'safe' | 'crash' | 'greed'

export function resolveEnding(state: State): Ending {
  if (state.greed) return 'greed'
  return canDepart(state) ? 'safe' : 'crash'
}
