import { gsap } from 'gsap'
import type { Floor } from '../types'

export function floorAtProgress(from: Floor, to: Floor, progress: number) {
  return Math.round(from + (to - from) * Math.max(0, Math.min(1, progress)))
}

export function animateTransit(element: HTMLElement, from: Floor, to: Floor, onFloor: (floor: number) => void, onComplete: () => void) {
  const movement = { progress: 0 }
  const shaftDistance = element.clientHeight * .12
  const timeline = gsap.timeline({ onComplete })

  timeline.to(movement, {
    progress: 1, duration: 3.2, ease: 'power2.inOut',
    onUpdate: () => onFloor(floorAtProgress(from, to, movement.progress)),
  }, 0)
  timeline.fromTo(element, { '--travel-shaft-y': `${-shaftDistance}px` }, {
    '--travel-shaft-y': `${shaftDistance}px`, duration: 3.2, ease: 'power2.inOut',
  }, 0)
  timeline.to(element, { '--travel-x': '-1px', '--travel-y': '3px', duration: .12, ease: 'power2.out' }, 0)
  timeline.to(element, { '--travel-x': '1px', '--travel-y': '-1px', duration: .12 }, .12)
  timeline.to(element, { '--travel-x': '-1px', '--travel-y': '1px', duration: .16, repeat: 15, yoyo: true, ease: 'sine.inOut' }, .24)
  timeline.to(element, { '--travel-x': '0px', '--travel-y': '0px', duration: .4, ease: 'power2.out' }, 2.8)

  return () => {
    timeline.kill()
    for (const property of ['--travel-x', '--travel-y', '--travel-shaft-y']) element.style.removeProperty(property)
  }
}
