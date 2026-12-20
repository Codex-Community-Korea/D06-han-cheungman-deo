export function Title({ onStart }: { onStart: () => void }) {
  return (
    <section className="title-screen">
      <p className="terminal-label">비상 승강기 운전실</p>
      <h1>한 층만 더</h1>
      <p className="title-subtitle">ONE MORE FLOOR</p>
      <p className="story-intro">공기 정화기가 곧 멈춘다. 마지막 승강기를 운전해 지상까지 살아남아야 한다.</p>
      <button className="primary" onClick={onStart}>게임 시작</button>
    </section>
  )
}
