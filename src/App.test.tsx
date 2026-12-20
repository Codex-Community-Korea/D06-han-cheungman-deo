import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from './App'

test('게임의 시작 화면을 표시한다', () => {
  const html = renderToStaticMarkup(<App />)
  expect(html).toContain('/images/backgrounds/game-start.png')
  expect(html).toContain('한 층만 더')
  expect(html).toContain('aria-label="운행 시작"')
  expect(html).toContain('aria-label="종료"')
  expect(html.match(/<button\b/g)).toHaveLength(2)
})

test('카메라 프리뷰에서는 게임 조작 화면을 숨긴다', () => {
  const html = renderToStaticMarkup(<App cameraPreview />)
  expect(html).toContain('data-phase="camera-preview"')
  expect(html).not.toContain('floor-control-scene')
  expect(html).not.toContain('camera-controls')
})
