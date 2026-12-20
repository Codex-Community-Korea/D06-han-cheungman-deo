export function Title({ onStart, onExit }: { onStart: () => void; onExit: () => void }) {
  return (
    <main className="title-screen">
      <div className="title-scene">
        <img src="/images/backgrounds/game-start.png" alt="한 층만 더 · 비상 승강기 운전실" width={1672} height={941} />
        <button className="title-hotspot title-start" type="button" aria-label="운행 시작" onClick={onStart} />
        <button className="title-hotspot title-exit" type="button" aria-label="종료" onClick={onExit} />
      </div>
    </main>
  )
}
