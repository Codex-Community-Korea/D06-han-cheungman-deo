# 한 층만 더 (One More Floor): 설계 및 개발 구조

## 개요
선택 중심 웹 게임. 핵전쟁 이후 지하 대피소에서 마지막 승강기를 운전하며 누구를 태우고 무엇을 남길지 정한다. 인물은 여섯 팀이며 각 정차 층에 한 팀씩 나타난다. 인물 설정은 `storytelling/characters.md`를 따른다. 현재 층 인물에게 질문을 3번 할 수 있고 AI가 그 인물로서 답한다. 한 판은 약 10분이다.

## 기능
| 기능 | 설명 | 우선순위 |
|---|---|---|
| 프로필 | 가족, 의사, 정비공, 노인, 윤서 어머니, 범죄자의 공개 카드 | Must |
| AI 대화 | 인물별 자유 질문 3번 | Must |
| 탑승 선택 | 인물을 태우고 내리기, 하중 표시 | Must |
| 케이블 손상 | 하중 한도가 줄어 희생이 필요해짐 | Must |
| 엔딩 | 무사 도착·추락의 본편 엔딩 2개 | Must |
| 도감 | 알아낸 비밀과 본 엔딩 (localStorage) | Should |
| 그림·소리 | 초상화, 경보, 모터 소리 | Could |
| 시점 이동 | 마우스로 시점을 좌우 각각 150도까지 이동, 층 도착과 면담 중 정면 고정 | Must |
| 조작판 | 현재 운행 경로의 다음 층을 숫자 버튼으로 입력하거나 OK로 출발, C로 입력 초기화 | Must |
| 운전실 화면 | 게임 시작 후 실제 승강기 이미지 전체를 표시하고 면담·탑승 선택을 화면 위에 배치 | Must |

## 기술 스택
Vite, React, TypeScript, Vitest, OpenAI API (Vite 개발 서버 경유). DB와 라우터는 쓰지 않는다.

## 화면
| 화면 | 플레이어가 하는 일 | 다음 |
|---|---|---|
| Title | 시작, 도감 열기 | Intro |
| Intro | B100에서 운전자 독백 후 OK 버튼으로 출발 | Transit |
| Transit | 승강기 이동 및 문 닫힘 | 도착 시 Profiles, CableEvent 또는 Ending |
| Profiles | 정면에서 문 열림 후 자동 면담 | Interview |
| Interview | 현재 층 인물에게 최대 3번 질문 (건너뛰기 가능) | Boarding |
| Boarding | 인물 태우기·내리기 | Transit 또는 B10의 FinalChoice |
| CableEvent | B50에서 B40으로 이동 중 줄어든 한도 확인 | B40의 Profiles |
| FinalChoice | 한도 안으로 내리고 출발, 또는 하중 초과 강제 출발 | Ending |
| Ending | 무사 도착 또는 추락, 다시 하기 | Title |

## 하중 규칙
| 대상 | kg |
|---|---|
| 가족 (두 명, 한 묶음) | 110 |
| 의사 | 80 |
| 정비공과 공구함 | 105 |
| 노인 | 55 |
| 윤서 어머니 | 60 |
| 범죄자 | 70 |

- **허용 하중(kg) = 120 + 4 × 내구도.** 내구도는 100에서 시작한다.
- 무혁 사건(B20): 내구도 -15. 케이블 손상(B50 → B40): -70. 정비공이 타 있으면 +40.

| 상황 | 내구도 (사건 없음 / 있음) | 허용 하중 |
|---|---|---|
| 손상 전 | 100 / 85 | 520 / 460 |
| 손상 후, 정비공 탑승 | 70 / 55 | 400 / 340 |
| 손상 후, 정비공 없음 | 30 / 15 | 240 / 180 |

- 케이블 손상 후 정비공을 내리면 +40도 사라지고, 같은 층에서 다시 태우면 회복된다.
- 여섯 팀은 480kg이라 손상 후에는 반드시 누군가 남는다.
- 일반 층에서는 하중이 한도 이하일 때만 출발할 수 있다. B10 최종 선택에서 하중 초과 상태로 강제 출발하면 추락한다.

## 층별 탑승
| 층 | 일 | 새 대기자 | 모두 태웠을 때 누적 |
|---|---|---|---|
| B100 | 시작, 독백 | 없음 | 0kg |
| B80 | 첫 정차 | 가족 | 110kg |
| B60 | 정차 | 정비공 | 215kg |
| B50 | 정차 | 윤서 어머니 | 275kg |
| B40 | 이동 중 케이블 손상 후 정차 | 범죄자 | 345kg |
| B20 | 정차. 범죄자가 타 있으면 50%로 무혁 사건 | 노인 | 400kg |
| B10 | 의사 면담 및 탑승 선택 후 최종 선택 | 의사 | 480kg |
| 1F | 도착, 엔딩 | | |

- 한 정차층에는 한 팀만 등장한다. 일반 정차층에서는 출발하기 전까지 내린 인물을 다시 태울 수 있고, 출발하면 남겨진 인물로 기록한다.
- 범죄자를 태우기 전에 그를 노리는 사람이 있다는 단서를 보여 준다.
- 시연용으로 `VITE_FORCE_AMBUSH=true`를 설정하면 무혁이 탑승 중인 경우 반드시 사건이 발생한다.

## 상태
    Phase = 'title' | 'intro' | 'transit' | 'profiles' | 'interview' | 'boarding' | 'cable' | 'final' | 'ending'
    Id    = 'family' | 'doctor' | 'mechanic' | 'elder' | 'mother' | 'criminal'
    State = { phase, floor: 100 | 80 | 60 | 50 | 40 | 20 | 10 | 1, fromFloor: Floor | null, durability, cableDamaged: boolean, ambushed: boolean, left: Id[], disembarked: Id[], aboard: Id[], chats: Record<Id, Message[]>, found: Id[] }
    Action = next | toggle(id) | asked(characterId, question, reply, revealed) | depart(ambushRoll, force) | restart

남은 질문 수 = 3 - 해당 대화의 사용자 메시지 수

## 대화 API
    POST /api/chat
    요청 { characterId, messages: [{ role: 'user' | 'assistant', content }] }
    응답 { reply: string, revealed: boolean }

서버는 모르는 ID, 4번째 질문, 100자를 넘는 질문을 거절한다.

## 폴더 구조
괄호의 (A), (B)는 아래 역할 분담의 담당이다.

```
One-More-Floor/
├── README.md
├── .env.example
├── package.json
├── vite.config.ts
├── docs/
│   └── architecture.md
├── server/                  (B)
│   ├── chatApi.ts
│   └── prompts.ts
├── public/
│   ├── images/
│   │   ├── backgrounds/
│   │   ├── characters/
│   │   ├── objects/
│   │   └── ui/
│   └── audio/
│       ├── bgm/
│       └── sfx/
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── types.ts             (A+B)
    ├── index.css
    ├── game/                (A)
    │   ├── reducer.ts
    │   ├── load.ts
    │   ├── ending.ts
    │   ├── codex.ts
    │   ├── camera.ts
    │   ├── roster.ts
    │   ├── load.test.ts
    │   ├── reducer.test.ts
    │   └── camera.test.ts
    ├── components/          (A)
    │   ├── Title.tsx
    │   ├── Profiles.tsx
    │   ├── Transit.tsx
    │   ├── Interview.tsx
    │   ├── Boarding.tsx
    │   ├── CableEvent.tsx
    │   ├── FinalChoice.tsx
    │   ├── Ending.tsx
    │   ├── GameHud.tsx
    │   ├── Cabin360.tsx
    │   ├── Portrait.tsx
    │   ├── FloorControl.tsx
    │   └── screens.test.tsx
    ├── ai/                  (B)
    │   ├── client.ts
    │   ├── fallback.ts
    │   └── client.test.ts
    └── data/                (B)
        ├── characters.ts
        ├── events.ts
        └── endings.ts
```

## 데이터 흐름
    React -> dispatch(action) -> reducer -> state -> 화면
    Interview 화면 -> src/ai -> POST /api/chat -> server/ -> OpenAI API

`src/game/`의 reducer는 React, DOM, 저장에 의존하지 않는 순수 함수다. 엔딩은 `resolveEnding(state)`로 정한다.
면담 화면은 `App`의 `requestChat` 속성으로 비동기 대화 클라이언트(`ChatRequest → Promise<ChatResponse>`)를 받는다. 연결 전에는 임시 응답을 사용하며 오류 발생 시 질문 횟수는 유지한다.
비밀과 프롬프트는 클라이언트 번들에 들어가지 않도록 `server/`에 둔다. API 키는 `VITE_` 접두사 없이 `.env`에 둔다.

## 팀 작업 연결

- `server/chatApi.ts`는 Vite 개발 서버의 `POST /api/chat` 요청을 검증하고 OpenAI Responses API에서 구조화된 답변을 받는다.
- `server/prompts.ts`는 인물별 비공개 프롬프트를 관리한다.
- `src/ai/client.ts`는 대화 요청과 응답 검증을 처리한다. `.env`의 `OPENAI_API_KEY`와 `VITE_USE_CHAT_API=true`를 설정하고 개발 서버를 재시작한다. 기본 모델은 `gpt-6.1-terra`이며 `OPENAI_MODEL`로 변경할 수 있다.
- `src/data/characters.ts`는 공개 프로필, `events.ts`는 사건 문장, `endings.ts`는 엔딩 문장을 관리한다. 실제 게임 화면에서 이 파일을 참조한다.
- `public/images/`와 `public/audio/`의 하위 폴더에 제작한 에셋을 배치한다. 캐릭터 이미지는 공개 프로필의 `portrait` 경로를 연결한다.
- `src/game/codex.ts`는 도감 데이터 형식을 정의한다. 저장 및 도감 화면은 후속 작업이다.

## 규칙
- AI 답변은 하중, 탑승, 엔딩을 바꾸지 않는다.
- 요청이 실패하면 기본 대사를 보여 주고 질문 횟수를 깎지 않는다.
- 개발 서버 미들웨어는 `npm run dev`에서만 동작한다. 배포하려면 서버리스 함수가 필요하다.
- 엔딩 추가 분기와 인물별 후일담은 시간이 남으면 구현한다.

## 역할 분담 (2명, 7시간)
A는 "게임이 돌아가게", B는 "인물이 말하게" 맡는다.

| | A: 게임과 화면 | B: AI와 콘텐츠 |
|---|---|---|
| 폴더 | `src/game/`, `src/components/`, `src/App.tsx` | `server/`, `src/ai/`, `src/data/`, `public/` |
| 하는 일 | 층 이동, 태우기·내리기, 하중·내구도 계산, 무혁 사건, 화면 7개, 도감 저장 | `/api/chat`, 인물 프롬프트, 기본 대사, 인물 데이터, 엔딩 문장, 그림·소리 |
| 테스트 | `load.test.ts` (하중표의 모든 경우) | 비밀이 그냥 물을 때 새지 않는지, 단서를 짚으면 나오는지 |
| API 키 | 필요 없음 | `.env`에서 관리 |

- `src/types.ts`는 함께 정하고, 바꿀 때는 먼저 알린다.
- A는 B를 기다리지 않는다. `src/ai/`가 없을 때는 고정 답변을 돌려주는 가짜 함수로 만든다.
- 서로의 폴더는 고치지 않는다. 작업마다 커밋하고 push 전에 `git pull --rebase`를 한다.

## 작업 순서
| 시간 | A | B |
|---|---|---|
| 0~1 (함께) | 뼈대, `types.ts` | `/api/chat` 형식, `.env.example` |
| 1~2.5 | reducer, 하중 계산, 테스트 | 대화 API, 4명 프롬프트 (가족·의사·정비공·노인) |
| 2.5~4 | 화면 연결 (Title~Boarding) | `Interview`에 연결할 `client.ts`, 기본 대사 |
| 4~5 (함께) | 합치기, B100부터 1F까지 한 판 통과 | 같음 |
| 5~6 | B20 사건, Ending, 도감 | 은정·무혁 추가, 후일담 |
| 6~7 (함께) | 버그 수정, 시연 연습 | 같음 |

5시간에 한 판이 안 돌면 은정·무혁과 도감을 뺀다.

## 미정 항목
| 질문 | 정하기 전 기본값 |
|---|---|
| 비밀을 "알아냈다"고 판정하는 방법 | 모델이 `revealed`를 반환하고 도감에만 사용 |
| 게임 화면 언어 | 한국어 |
