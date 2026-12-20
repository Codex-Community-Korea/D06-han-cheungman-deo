import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from './App'

test('게임의 시작 화면을 표시한다', () => {
  expect(renderToStaticMarkup(<App />)).toContain('한 층만 더')
})

test('카메라 프리뷰에서는 게임 조작 화면을 숨긴다', () => {
  const html = renderToStaticMarkup(<App cameraPreview />)
  expect(html).toContain('data-phase="camera-preview"')
  expect(html).toMatch(/class="terminal" hidden/)
  expect(html).not.toContain('camera-controls')
})
