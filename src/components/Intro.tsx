import { MAX_QUESTIONS } from '../types'

export function Intro() {
  return (
    <section className="intro-briefing" aria-label="게임 배경과 운행 안내">
      <header>
        <p className="dialogue-floor">B100 · 비상 대피 기록</p>
        <h2>마지막 승강기</h2>
      </header>
      <div className="intro-story">
        <p>핵전쟁 이후, 생존자들은 지하 100층 대피소에서 버텨 왔다. 첫 피난 승강기가 떠난 지 47일. 정원이 모자라 많은 사람이 남겨졌다.</p>
        <p>오늘, 공기 정화기가 곧 멈춘다. 지상이 안전한지는 아무도 모른다. 마지막 승강기만이 사람들을 지상으로 데려갈 수 있다.</p>
        <p>당신은 승강기 운전자이자 지수의 배우자, 하린의 부모다. 지하 100층에서 출발해 층마다 기다리는 사람들의 사정을 듣고, 누구를 데려갈지 결정해야 한다.</p>
      </div>
      <div className="intro-instructions">
        <h3>운행 규정</h3>
        <ul>
          <li>정차층의 인물에게 최대 {MAX_QUESTIONS}번 질문하고 탑승 여부를 결정한다.</li>
          <li>하중과 내구도를 확인하며 지상까지 이동한다.</li>
          <li>출발하기 전까지 승객을 태우거나 내릴 수 있다.</li>
        </ul>
      </div>
      <blockquote>한 층만 더… 어떻게든 지상까지 가야 해.</blockquote>
      <p className="intro-action">조작판의 OK 버튼을 눌러 운행을 시작하세요.</p>
    </section>
  )
}
