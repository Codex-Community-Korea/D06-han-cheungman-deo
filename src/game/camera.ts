import type { Phase } from '../types'

export const FRONT_VIEW = { yaw: 0, pitch: 0 }
export const YAW_LIMIT = 150

export function canLookAround(phase: Phase): boolean {
  return phase === 'transit' || phase === 'boarding' || phase === 'final'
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

export function isNearCameraControl(view: typeof FRONT_VIEW, rect: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>, x: number, y: number, margin: number) {
  return Math.abs(view.yaw) < 65 && Math.abs(view.pitch) < 65
    && x >= rect.left - margin && x <= rect.right + margin
    && y >= rect.top - margin && y <= rect.bottom + margin
}
