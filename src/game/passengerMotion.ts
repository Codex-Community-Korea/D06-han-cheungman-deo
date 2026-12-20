import { gsap } from 'gsap'
import type { Action, State } from '../types'
import { mechanicWillFollow } from './load'

type PassengerAction = Extract<Action, { type: 'toggle' | 'depart' }>

export function passengerMotion(state: State, action: PassengerAction, seen: ReadonlySet<string>) {
  if (action.type === 'depart') {
    if (!mechanicWillFollow(state) || (state.phase === 'boarding' && state.floor === 10)) return
    return { kind: 'farewell', action, key: 'exit:mechanic', quick: false, showBack: !seen.has('exit:mechanic') } as const
  }
  const kind = state.aboard.includes(action.id) ? 'exit' : 'enter'
  const key = `${kind}:${action.id}`
  const quick = seen.has(key)
  return { kind, action, key, quick, showBack: kind === 'exit' && !quick } as const
}

export type PassengerMotion = NonNullable<ReturnType<typeof passengerMotion>>

export function animatePassenger(root: HTMLElement, motion: PassengerMotion, step: () => void, close: () => void, finish: () => void) {
  const actor = root.querySelector<HTMLElement>('.moving-passenger')!
  const timeline = gsap.timeline({ onComplete: finish })
  const entering = motion.kind === 'enter'
  if (motion.quick) {
    timeline.fromTo(actor, { opacity: entering ? 1 : 0 }, { opacity: entering ? 0 : 1, duration: .2 })
  } else {
    const farewell = motion.kind === 'farewell'
    const width = actor.parentElement!.clientWidth
    const near = { xPercent: -50, x: width * .24, y: width * .19, scale: 1.48 }
    const far = { xPercent: -50, x: 0, y: 0, scale: 1 }
    timeline.fromTo(actor, entering ? far : near, {
      ...(entering ? near : far), duration: 1.2, ease: 'power1.inOut',
    }, 0)
    timeline.fromTo(actor, { opacity: entering ? 1 : 0 }, {
      opacity: entering ? 0 : 1, duration: .45, ease: 'sine.inOut',
    }, entering ? .75 : 0)
    if (motion.showBack) {
      timeline.to(actor.querySelector('.passenger-back'), { opacity: 0, duration: .2 }, 1)
      timeline.from(actor.querySelector('.passenger-front'), { opacity: 0, duration: .2 }, 1)
    }
    timeline.call(step, [], .25).call(step, [], .79)
    if (farewell) timeline.call(close, [], 1.85)
    if (!entering) timeline.to({}, { duration: farewell ? 1.15 : .3 })
  }
  return () => { timeline.kill() }
}
