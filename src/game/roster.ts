import type { Floor, Id } from '../types'

export const weights: Record<Id, number> = {
  family: 110,
  doctor: 80,
  mechanic: 105,
  elder: 55,
  mother: 60,
  criminal: 70,
}

export const arrivals: Record<Floor, readonly Id[]> = {
  100: ['family', 'doctor', 'mechanic'],
  75: ['mother', 'criminal'],
  50: ['elder'],
  25: [],
  1: [],
}
