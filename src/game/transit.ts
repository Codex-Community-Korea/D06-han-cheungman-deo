import { gsap } from 'gsap'
import type { Floor } from '../types'

export function floorAtProgress(from: Floor, to: Floor, progress: number) {
  return Math.round(from + (to - from) * Math.max(0, Math.min(1, progress)))
}

export function animateTransit(element: HTMLElement, from: Floor, to: Floor, onFloor: (floor: number) => void, onComplete: () => void) {
  const movement = { progress: 0, opacity: 0, x: 0, y: 0 }
  const shaftDistance = element.clientHeight * 2.8
  const timeline = gsap.timeline({
    onComplete,
    onUpdate: () => {
      element.style.setProperty('--travel-shaft-y', `${shaftDistance * movement.progress}px`)
      element.style.setProperty('--travel-shaft-opacity', String(movement.opacity))
      element.style.setProperty('--travel-x', `${movement.x}px`)
      element.style.setProperty('--travel-y', `${movement.y}px`)
      onFloor(floorAtProgress(from, to, movement.progress))
    },
  })

  timeline.to(movement, {
    progress: 1, duration: 2.2, ease: 'power1.inOut',
  }, 0)
  timeline.to(movement, { opacity: 1, duration: .16, ease: 'none' }, .35)
  timeline.to(movement, { x: -1, y: 3, duration: .12, ease: 'power2.out' }, 0)
  timeline.to(movement, { x: 1, y: -1, duration: .12 }, .12)
  timeline.to(movement, { x: -1.5, y: 2, duration: .16, repeat: 9, yoyo: true, ease: 'sine.inOut' }, .24)
  timeline.to(movement, { x: 0, y: 0, duration: .36, ease: 'power2.out' }, 1.84)

  return () => {
    timeline.kill()
    for (const property of ['--travel-x', '--travel-y', '--travel-shaft-y', '--travel-shaft-opacity']) element.style.removeProperty(property)
  }
}
