import type { Phase } from '../types'

export const FRONT_VIEW = { yaw: 0, pitch: 0 }
export const YAW_LIMIT = 150

export function canLookAround(phase: Phase): boolean {
  return phase === 'intro' || phase === 'transit' || phase === 'boarding' || phase === 'final'
}

export function cameraViewAt(x: number, y: number, width: number, height: number) {
  if (width <= 0 || height <= 0) return FRONT_VIEW

  const normalized = (position: number, size: number) => Math.max(-1, Math.min(1, 2 * position / size - 1))
  return { yaw: normalized(x, width) * YAW_LIMIT, pitch: normalized(y, height) * 89 }
}

export function advanceCamera(current: typeof FRONT_VIEW, target: typeof FRONT_VIEW) {
  const approach = (from: number, to: number) => Math.abs(to - from) < .1 ? to : from + (to - from) * .224
  return { yaw: approach(current.yaw, target.yaw), pitch: approach(current.pitch, target.pitch) }
}
