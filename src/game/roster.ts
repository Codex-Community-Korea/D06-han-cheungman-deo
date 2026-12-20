import type { Floor, Id } from '../types'

export const weights: Record<Id, number> = {
  family: 110,
  doctor: 80,
  mechanic: 105,
  elder: 55,
  mother: 60,
  criminal: 70,
}

export const floors: readonly Floor[] = [100, 90, 80, 60, 50, 40, 20, 10, 1]
export const AMBUSH_FLOOR = 20
export const CABLE_FLOOR = 10

export function nextFloor(floor: Floor): Floor | undefined {
  return floors[floors.indexOf(floor) + 1]
}

export const arrivals: Record<Floor, readonly Id[]> = {
  100: [],
  90: ['family'],
  80: ['doctor'],
  60: ['mechanic'],
  50: ['mother'],
  40: ['criminal'],
  20: ['elder'],
  10: [],
  1: [],
}
