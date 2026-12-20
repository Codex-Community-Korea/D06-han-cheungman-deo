import { renderToStaticMarkup } from 'react-dom/server'
import { expect, test } from 'vitest'
import App from './App'

test('게임의 시작 화면을 표시한다', () => {
  expect(renderToStaticMarkup(<App />)).toContain('한 층만 더')
})
