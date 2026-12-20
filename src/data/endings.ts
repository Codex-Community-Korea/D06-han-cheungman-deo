import type { Ending } from '../game/ending'

export const endingText: Record<Ending, { title: string; description: string }> = {
  safe: { title: '무사 도착', description: '승강기가 지상에 도착했습니다.' },
  crash: { title: '추락', description: '케이블이 하중을 견디지 못했습니다.' },
  greed: { title: '욕심', description: '두식은 승강장에서 유진 곁에 남았다. 문이 닫히고 승강기가 잠시 올라가다 케이블이 끊어졌다.' },
}
