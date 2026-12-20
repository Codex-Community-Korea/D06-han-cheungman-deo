import type { Floor, Id } from '../types'

export const weights: Record<Id, number> = {
  family: 110,
  doctor: 80,
  mechanic: 105,
  elder: 55,
  mother: 60,
  criminal: 70,
}

export const floors: readonly Floor[] = [100, 90, 80, 75, 65, 50, 25, 1]

export function nextFloor(floor: Floor): Floor | undefined {
  return floors[floors.indexOf(floor) + 1]
}

export const arrivals: Record<Floor, readonly Id[]> = {
  100: ['family'],
  90: ['doctor'],
  80: ['mechanic'],
  75: ['mother'],
  65: ['criminal'],
  50: ['elder'],
  25: [],
  1: [],
}
