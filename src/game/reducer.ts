import type { Action, Id, State } from '../types'
import { resolveEnding } from './ending'
import { canDepart } from './load'
import { arrivals } from './roster'

export function createInitialState(): State {
  return {
    phase: 'title',
    floor: 100,
    durability: 100,
    ambushed: false,
    left: [],
    aboard: [],
    chats: { family: [], doctor: [], mechanic: [], elder: [], mother: [], criminal: [] },
    found: [],
  }
}

export function waitingPassengers(state: State): Id[] {
  return arrivals[state.floor].filter(id => !state.aboard.includes(id) && !state.left.includes(id))
}

export function remainingQuestions(state: State, id: Id): number {
  return 3 - state.chats[id].filter(message => message.role === 'user').length
}

export function gameReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'next':
      switch (state.phase) {
        case 'title':
          return { ...state, phase: 'profiles' }
        case 'profiles':
          return { ...state, phase: 'interview' }
        case 'interview':
          return { ...state, phase: 'boarding' }
        case 'cable':
          return { ...state, phase: 'final' }
        default:
          return state
      }

    case 'toggle': {
      if (state.phase !== 'boarding' && state.phase !== 'final') return state

      if (state.aboard.includes(action.id)) {
        return {
          ...state,
          aboard: state.aboard.filter(id => id !== action.id),
          left: [...state.left, action.id],
          durability: state.durability - (state.phase === 'final' && action.id === 'mechanic' ? 40 : 0),
        }
      }

      if (state.phase !== 'boarding' || !waitingPassengers(state).includes(action.id)) return state
      return { ...state, aboard: [...state.aboard, action.id] }
    }

    case 'asked': {
      const { characterId, question, reply, revealed } = action
      const content = question.trim()
      if (
        state.phase !== 'interview' ||
        !waitingPassengers(state).includes(characterId) ||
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
        return { ...state, phase: 'ending', floor: ending === 'safe' ? 1 : state.floor }
      }

      if (state.phase !== 'boarding' || !canDepart(state)) return state
      const left = [...state.left, ...waitingPassengers(state)]

      switch (state.floor) {
        case 100:
          return { ...state, phase: 'profiles', floor: 75, left }
        case 75: {
          const ambushed = state.aboard.includes('criminal') && action.ambushRoll < 0.5
          return {
            ...state,
            phase: 'profiles',
            floor: 50,
            left,
            ambushed,
            durability: state.durability - (ambushed ? 15 : 0),
          }
        }
        case 50:
          return {
            ...state,
            phase: 'cable',
            floor: 25,
            left,
            durability: state.durability - 70 + (state.aboard.includes('mechanic') ? 40 : 0),
          }
        default:
          return state
      }
    }

    case 'restart':
      return createInitialState()
  }
}
