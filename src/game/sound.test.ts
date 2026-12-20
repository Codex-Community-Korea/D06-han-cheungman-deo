import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import { musicForPhase, soundForPhase } from './sound'

test('도착과 케이블 사건 단계에서 각각 준비된 효과음을 재생한다', () => {
  expect(soundForPhase('profiles')).toBe('arrival')
  expect(soundForPhase('cable')).toBe('cable')
  expect(soundForPhase('falling')).toBe('cable')
  expect(soundForPhase('intro')).toBeUndefined()
  expect(soundForPhase('interview')).toBeUndefined()
  for (const name of ['floor-arrival', 'cable-strain', 'step']) {
    expect(existsSync(`public/audio/sfx/${name}.wav`)).toBe(true)
  }
})

test('시작 화면과 운행 중의 배경음악이 실제 에셋을 사용한다', () => {
  expect(musicForPhase('title')).toBe('/audio/bgm/title.wav')
  expect(musicForPhase('intro')).toBe('/audio/bgm/interview.wav')
  expect(musicForPhase('transit')).toBe(musicForPhase('interview'))
  expect(existsSync(`public${musicForPhase('title')}`)).toBe(true)
  expect(existsSync(`public${musicForPhase('interview')}`)).toBe(true)
})
