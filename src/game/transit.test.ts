import { expect, test, vi } from 'vitest'
import { gsap } from 'gsap'
import { animateTransit, floorAtProgress } from './transit'

test('운행 중 출발층부터 도착층까지 진행률에 맞춰 층수를 표시한다', () => {
  expect(floorAtProgress(100, 80, 0)).toBe(100)
  expect(floorAtProgress(100, 80, .5)).toBe(90)
  expect(floorAtProgress(50, 40, 1)).toBe(40)
  expect(floorAtProgress(10, 1, 1.5)).toBe(1)
  expect(floorAtProgress(50, 40, -.5)).toBe(50)
})

test('B40 이후 여러 번 이동해도 층수와 창문 배경의 위치 및 투명도를 함께 갱신한다', () => {
  const style = { setProperty: vi.fn(), removeProperty: vi.fn() }
  const element = { style, clientHeight: 500 } as unknown as HTMLElement

  for (const [from, to] of [[40, 20], [20, 10], [10, 1]] as const) {
    const onFloor = vi.fn()
    const cleanup = animateTransit(element, from, to, onFloor, vi.fn())
    try {
      const timeline = gsap.globalTimeline.getChildren(false, false, true).at(-1)
      expect(timeline).toBeDefined()
      timeline?.progress(.5)
      expect(onFloor).toHaveBeenLastCalledWith(floorAtProgress(from, to, .5))
      expect(style.setProperty).toHaveBeenCalledWith('--travel-shaft-y', '700px')
      expect(style.setProperty).toHaveBeenCalledWith('--travel-shaft-opacity', '1')
    } finally {
      cleanup()
    }
    expect(style.removeProperty).toHaveBeenCalledWith('--travel-shaft-y')
    style.setProperty.mockClear()
  }
})
