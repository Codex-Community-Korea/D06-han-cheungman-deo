# 한 층만 더

**Campus War: AI Game Build** · 2026년 12월 20일 · 서울대학교 39동

| 조 | 팀 번호 | 팀명 |
|---|---|---|
| D조 | D06 | 한 층만 더 |

## 개발 환경

Node.js 24 권장.

```bash
npm ci
npm run dev
```

- 빌드: `npm run build`
- 린트: `npm run lint`
- 테스트: `npm test`

게임 엔진과 화면, AI 대화 서버를 사용할 수 있다. 실제 AI 응답을 사용하려면 `.env.example`을 `.env`로 복사하고 `OPENAI_API_KEY`를 입력한 뒤 `VITE_USE_CHAT_API=true`로 설정하고 개발 서버를 재시작한다. 키가 없는 상태에서는 임시 응답으로 플레이할 수 있다.

- [프로젝트 구조 및 담당](docs/architecture.md)
- [개발 브랜치](docs/branches.md)
- [GitHub 협업 규칙](docs/github_rule.md)
