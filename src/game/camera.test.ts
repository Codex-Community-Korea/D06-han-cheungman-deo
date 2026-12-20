import { expect, test } from 'vitest'
import { advanceCamera, cameraViewAt, canLookAround, FRONT_VIEW, isNearCameraControl } from './camera'

test('마우스로 시점을 연속해서 움직이며 좌우 150도에서 멈춘다', () => {
  expect(cameraViewAt(400, 300, 800, 600)).toEqual(FRONT_VIEW)
  expect(cameraViewAt(0, 0, 800, 600)).toEqual({ yaw: -150, pitch: -89 })
  expect(cameraViewAt(600, 300, 800, 600)).toEqual({ yaw: 75, pitch: 0 })
  expect(cameraViewAt(800, 600, 800, 600)).toEqual({ yaw: 150, pitch: 89 })
  expect(cameraViewAt(-100, 900, 800, 600)).toEqual({ yaw: -150, pitch: 89 })
  expect(cameraViewAt(0, 0, 0, 0)).toEqual(FRONT_VIEW)
})

test('카메라가 목표 시점까지 여러 프레임으로 부드럽게 이동한다', () => {
  const target = { yaw: 150, pitch: -89 }
  const first = advanceCamera(FRONT_VIEW, target)
  expect(first.yaw).toBeCloseTo(33.6)
  let view = first
  for (let index = 0; index < 100; index++) view = advanceCamera(view, target)
  expect(view).toEqual(target)
})

test('층 도착, 문 열림, 면담과 케이블 사건에서는 정면 고정', () => {
  expect(canLookAround('profiles')).toBe(false)
  expect(canLookAround('interview')).toBe(false)
  expect(canLookAround('cable')).toBe(false)
  expect(canLookAround('transit')).toBe(true)
  expect(canLookAround('boarding')).toBe(true)
  expect(canLookAround('final')).toBe(true)
})

test('정면 조작 버튼에 접근하면 카메라가 멈추고 뒷면에서는 계속 움직인다', () => {
  const rect = { left: 600, right: 700, top: 400, bottom: 440 }
  expect(isNearCameraControl(FRONT_VIEW, rect, 580, 420, 30)).toBe(true)
  expect(isNearCameraControl(FRONT_VIEW, rect, 500, 420, 30)).toBe(false)
  expect(isNearCameraControl({ yaw: 150, pitch: 0 }, rect, 650, 420, 30)).toBe(false)
})
