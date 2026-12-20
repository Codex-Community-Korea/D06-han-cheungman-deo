import type { Action, Id, State } from '../types'
import { MAX_QUESTIONS } from '../types'
import { resolveEnding } from './ending'
import { canDepart } from './load'
import { AMBUSH_FLOOR, arrivals, CABLE_FLOOR, nextFloor } from './roster'

export function createInitialState(): State {
  return {
    phase: 'title',
    floor: 100,
    fromFloor: null,
    durability: 100,
    cableDamaged: false,
    ambushed: false,
    left: [],
    disembarked: [],
    interviewIndex: 0,
    aboard: [],
    chats: { family: [], doctor: [], mechanic: [], elder: [], mother: [], criminal: [], yujin: [] },
    found: [],
  }
}

export function waitingPassengers(state: State): Id[] {
  if (state.phase === 'transit' || state.phase === 'cable') return []
  const waiting = new Set([...state.disembarked, ...arrivals[state.floor]])
  return [...waiting].filter(id => !state.aboard.includes(id) && !state.left.includes(id))
}

export function remainingQuestions(state: State, id: Id): number {
  return MAX_QUESTIONS - state.chats[id].filter(message => message.role === 'user').length
}

export function interviewTarget(state: State): Id | undefined {
  return waitingPassengers(state)[state.interviewIndex]
}

export function gameReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'next':
      switch (state.phase) {
        case 'title':
          return { ...state, phase: 'intro' }
        case 'transit':
          if (state.floor === 1) return { ...state, phase: 'profiles', fromFloor: null }
          if (state.floor === CABLE_FLOOR && !state.cableDamaged) {
            return {
              ...state, phase: 'cable', cableDamaged: true,
              durability: state.durability - 70 + (state.aboard.includes('mechanic') ? 40 : 0),
            }
          }
          return {
            ...state, phase: 'profiles', fromFloor: null,
            durability: state.durability - (state.floor === AMBUSH_FLOOR && state.ambushed ? 15 : 0),
          }
        case 'profiles':
          return { ...state, phase: state.floor === 1 ? 'ending' : 'interview' }
        case 'interview':
          return state.interviewIndex + 1 < waitingPassengers(state).length
            ? { ...state, interviewIndex: state.interviewIndex + 1 }
            : { ...state, phase: 'boarding', interviewIndex: 0 }
        case 'cable':
          return { ...state, phase: 'profiles', fromFloor: null }
        default:
          return state
      }

    case 'toggle': {
      if (state.phase !== 'boarding' && state.phase !== 'final') return state

      if (state.aboard.includes(action.id)) {
        return {
          ...state,
          aboard: state.aboard.filter(id => id !== action.id),
          left: state.phase === 'final' ? [...state.left, action.id] : state.left,
          disembarked: state.phase === 'boarding' ? [action.id, ...state.disembarked] : state.disembarked,
          durability: state.durability - (state.cableDamaged && action.id === 'mechanic' ? 40 : 0),
        }
      }

      if (state.phase !== 'boarding' || !waitingPassengers(state).includes(action.id)) return state
      return {
        ...state,
        aboard: [...state.aboard, action.id],
        disembarked: state.disembarked.filter(id => id !== action.id),
        durability: state.durability + (state.cableDamaged && action.id === 'mechanic' ? 40 : 0),
      }
    }

    case 'asked': {
      const { characterId, question, reply, revealed } = action
      const content = question.trim()
      if (
        state.phase !== 'interview' ||
        interviewTarget(state) !== characterId ||
        remainingQuestions(state, characterId) <= 0 ||
        !content ||
        content.length > 100 ||
        !reply.trim()
      ) return state

      return {
        ...state,
        chats: {
          ...state.chats,
          [characterId]: [
            ...state.chats[characterId],
            { role: 'user', content },
            { role: 'assistant', content: reply },
          ],
        },
        found: revealed && !state.found.includes(characterId) ? [...state.found, characterId] : state.found,
      }
    }

    case 'depart': {
      if (state.phase === 'final') {
        const ending = resolveEnding(state)
        if (ending === 'crash' && !action.force) return state
        return ending === 'safe'
          ? { ...state, phase: 'transit', floor: 1, fromFloor: state.floor }
          : { ...state, phase: 'ending' }
      }

      if (state.phase !== 'boarding' && state.phase !== 'intro') return state
      const left = [...state.left, ...waitingPassengers(state)]

      if (state.floor === 10 && state.phase === 'boarding') {
        return { ...state, phase: 'final', left, disembarked: [] }
      }
      if (!canDepart(state)) return state

      const floor = nextFloor(state.floor)
      if (floor === undefined || floor === 1) return state

      return {
        ...state, phase: 'transit', floor, fromFloor: state.floor, left, disembarked: [],
        ambushed: floor === AMBUSH_FLOOR
          ? state.aboard.includes('criminal') && action.ambushRoll < 0.5
          : state.ambushed,
      }
    }

    case 'restart':
      return createInitialState()
  }
}
