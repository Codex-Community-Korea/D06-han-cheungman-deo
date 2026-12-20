import type { Floor, Id } from '../types'

export const weights: Record<Id, number> = {
  family: 110,
  doctor: 80,
  mechanic: 105,
  elder: 55,
  mother: 60,
  criminal: 70,
  yujin: 40,
}

export const floors: readonly Floor[] = [100, 80, 60, 50, 40, 20, 10, 1]
export const AMBUSH_FLOOR = 20
export const CABLE_FLOOR = 40

export function nextFloor(floor: Floor): Floor | undefined {
  return floors[floors.indexOf(floor) + 1]
}

export function floorBackground(floor: Floor) {
  return `/images/backgrounds/${floor === 1 ? '1층' : `B${floor}`}.png`
}

export const travelBackground = '/images/backgrounds/ele_shaft.png'

export const arrivals: Record<Floor, readonly Id[]> = {
  100: [],
  80: ['family'],
  60: ['mechanic'],
  50: ['doctor'],
  40: ['criminal'],
  20: ['elder', 'yujin'],
  10: ['mother'],
  1: [],
}
