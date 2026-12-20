import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { soundForPhase } from './sound'

test('도착과 케이블 사건 단계에서 각각 준비된 효과음을 재생한다', () => {
  expect(soundForPhase('profiles')).toBe('arrival')
  expect(soundForPhase('cable')).toBe('cable')
  expect(soundForPhase('intro')).toBeUndefined()
  expect(soundForPhase('interview')).toBeUndefined()
  for (const name of ['button', 'floor-arrival', 'cable-strain']) {
    expect(existsSync(`public/audio/sfx/${name}.wav`)).toBe(true)
  }
})
