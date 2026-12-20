import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { ChatResponse, Id, State } from '../types'
import type { ChatClient } from '../ai/client'
import { fallbackReply } from '../ai/fallback'
import { remainingQuestions, waitingPassengers } from '../game/reducer'
import { characters } from '../data/characters'
import { Portrait } from './Portrait'

type Props = {
  state: State
  requestChat: ChatClient
  onAnswer: (id: Id, question: string, answer: ChatResponse) => void
  onNext: () => void
  preview: boolean
}

export function Interview({ state, requestChat, onAnswer, onNext, preview }: Props) {
  const waiting = waitingPassengers(state)
  const [selected, setSelected] = useState<Id | undefined>(waiting[0])
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const active = selected && waiting.includes(selected) ? selected : waiting[0]
  const remaining = active ? remainingQuestions(state, active) : 0

  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const content = question.trim()
    if (inFlight.current || !active || !remaining || !content || content.length > 100) return

    inFlight.current = true
    setPending(true)
    setError('')
    try {
      const answer = await requestChat({
        characterId: active,
        messages: [...state.chats[active], { role: 'user', content }],
      })
      if (typeof answer.reply !== 'string' || !answer.reply.trim() || typeof answer.revealed !== 'boolean') {
        throw new Error('Invalid chat response')
      }
      onAnswer(active, content, answer)
      setQuestion('')
    } catch {
      setError(`“${fallbackReply}” 응답이 끊겼습니다. 질문 횟수는 유지됩니다.`)
    } finally {
      inFlight.current = false
      setPending(false)
    }
  }

  return (
    <section className="phase-panel">
      <div className="section-heading">
        <h2>면담</h2>
        {preview && <span className="terminal-label">임시 응답 사용 중</span>}
      </div>
      <div className="interview-layout">
        <nav className="interview-nav" aria-label="면담 대상">
          {waiting.map(id => (
            <button key={id} type="button" aria-pressed={id === active} disabled={pending}
              onClick={() => { setSelected(id); setQuestion(''); setError('') }}>
              <span>{characters[id].name}</span>
              <small>{remainingQuestions(state, id)} / 3회</small>
            </button>
          ))}
        </nav>
        {active && (
          <div className="interview-terminal">
            <div className="interview-profile">
              <Portrait id={active} />
              <div><h3>{characters[active].name}</h3><p className="muted">{characters[active].clue}</p></div>
            </div>
            <div className="dialogue" role="log" aria-label="대화 기록">
              <p className="message character-message">{characters[active].greeting}</p>
              {state.chats[active].map((message, index) => (
                <p key={index} className={`message ${message.role === 'user' ? 'user-message' : 'character-message'}`}>
                  <small>{message.role === 'user' ? '운전자' : characters[active].name}</small>
                  {message.content}
                </p>
              ))}
              {pending && <p className="muted" role="status">응답 대기 중…</p>}
            </div>
            {error && <p className="notice" role="alert">{error}</p>}
            <form className="question-form" onSubmit={ask}>
              <label htmlFor="question">남은 질문 {remaining}회</label>
              <div>
                <input id="question" value={question} onChange={event => setQuestion(event.target.value)}
                  maxLength={100} disabled={pending || remaining === 0} placeholder="단서를 바탕으로 질문하세요" required />
                <button className="primary" disabled={pending || remaining === 0 || !question.trim()}>질문</button>
              </div>
            </form>
          </div>
        )}
      </div>
      <div className="actions"><button className="primary" disabled={pending} onClick={onNext}>탑승 선택</button></div>
    </section>
  )
}
