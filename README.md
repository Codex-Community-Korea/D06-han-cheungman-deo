# 한 층만 더

**Campus War: AI Game Build** · 2026년 12월 20일 · 서울대학교 39동

| 조 | 팀 번호 | 팀명 |
|---|---|---|
| D조 | D06 | 한 층만 더 |

## 게임 실행 방법

Mac과 Windows에서 Node.js 24 사용을 권장한다. 저장소를 처음 받는 경우 터미널에서 아래 명령을 실행한다.

```bash
git clone https://github.com/Codex-Community-Korea/D06-han-cheungman-deo.git
cd D06-han-cheungman-deo
```

### PR 리뷰 중 실행

```bash
git fetch origin
git switch feat/game-controls
git pull --ff-only origin feat/game-controls
```

### main 머지 후 실행

```bash
git switch main
git pull --ff-only origin main
```

### 개발 서버 시작

```bash
npm ci
npm run dev
```

터미널에 출력된 로컬 주소(기본 [http://localhost:5173](http://localhost:5173))를 브라우저에서 열고 운행 시작을 누른다. 종료하려면 터미널에서 `Ctrl+C`를 누른다.

### 실제 AI 대화 사용

API 키가 없어도 임시 응답으로 게임을 플레이할 수 있다. 실제 AI 대화를 확인하려면 `.env.example` 파일을 복사해 프로젝트 루트에 `.env` 파일을 만들고 다음과 같이 설정한다.

```dotenv
OPENAI_API_KEY=발급받은_API_키
OPENAI_MODEL=gpt-6.1-terra
VITE_USE_CHAT_API=true
VITE_FORCE_AMBUSH=false
```

설정 후 개발 서버를 재시작한다. API 키와 `.env`는 GitHub에 올리지 않는다.

## 개발 명령

- 빌드: `npm run build`
- 린트: `npm run lint`
- 테스트: `npm test`

- [프로젝트 구조 및 담당](docs/architecture.md)
- [개발 브랜치](docs/branches.md)
- [GitHub 협업 규칙](docs/github_rule.md)
