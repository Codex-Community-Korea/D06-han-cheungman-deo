import { gsap } from 'gsap'
import type { Floor } from '../types'

export function floorAtProgress(from: Floor, to: Floor, progress: number) {
  return Math.round(from + (to - from) * Math.max(0, Math.min(1, progress)))
}

export function animateTransit(element: HTMLElement, from: Floor, to: Floor, onFloor: (floor: number) => void, onComplete: () => void) {
  const movement = { progress: 0 }
  const shaftDistance = element.clientHeight * 2.8
  const timeline = gsap.timeline({ onComplete })

  timeline.to(movement, {
    progress: 1, duration: 2.2, ease: 'power1.inOut',
    onUpdate: () => onFloor(floorAtProgress(from, to, movement.progress)),
  }, 0)
  timeline.fromTo(element, { '--travel-shaft-y': '0px' }, {
    '--travel-shaft-y': `${shaftDistance}px`, duration: 2.2, ease: 'power1.inOut',
  }, 0)
  timeline.fromTo(element, { '--travel-shaft-opacity': 0 }, {
    '--travel-shaft-opacity': 1, duration: .16, ease: 'none',
  }, .35)
  timeline.to(element, { '--travel-x': '-1px', '--travel-y': '3px', duration: .12, ease: 'power2.out' }, 0)
  timeline.to(element, { '--travel-x': '1px', '--travel-y': '-1px', duration: .12 }, .12)
  timeline.to(element, { '--travel-x': '-1.5px', '--travel-y': '2px', duration: .16, repeat: 9, yoyo: true, ease: 'sine.inOut' }, .24)
  timeline.to(element, { '--travel-x': '0px', '--travel-y': '0px', duration: .36, ease: 'power2.out' }, 1.84)

  return () => {
    timeline.kill()
    for (const property of ['--travel-x', '--travel-y', '--travel-shaft-y', '--travel-shaft-opacity']) element.style.removeProperty(property)
  }
}
