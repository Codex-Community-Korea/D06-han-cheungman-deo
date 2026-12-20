import { expect, test } from 'vitest'
import { floorAtProgress } from './transit'

test('운행 중 출발층부터 도착층까지 진행률에 맞춰 층수를 표시한다', () => {
  expect(floorAtProgress(100, 80, 0)).toBe(100)
  expect(floorAtProgress(100, 80, .5)).toBe(90)
  expect(floorAtProgress(50, 40, 1)).toBe(40)
  expect(floorAtProgress(10, 1, 1.5)).toBe(1)
  expect(floorAtProgress(50, 40, -.5)).toBe(50)
})
