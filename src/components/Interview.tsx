import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { ChatResponse, Id, State } from '../types'
import type { ChatClient } from '../ai/client'
import { fallbackReply } from '../ai/fallback'
import { interviewTarget, remainingQuestions, waitingPassengers } from '../game/reducer'
import { characterOpeningLines, characters } from '../data/characters'
import { eventText } from '../data/events'

type Props = {
  state: State
  requestChat: ChatClient
  onAnswer: (id: Id, question: string, answer: ChatResponse) => void
  onNext: () => void
  preview: boolean
}

export function Interview({ state, requestChat, onAnswer, onNext, preview }: Props) {
  const active = interviewTarget(state)
  const hasNext = state.interviewIndex + 1 < waitingPassengers(state).length
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const inFlight = useRef(false)
  const log = useRef<HTMLDivElement>(null)
  const remaining = active ? remainingQuestions(state, active) : 0
  const messageCount = active ? state.chats[active].length : 0

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight
  }, [active, messageCount, pending])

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
        ...(active === 'yujin' ? { fatherAboard: state.aboard.includes('mechanic') } : {}),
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
    <section className="interview-dialogue" aria-label="캐릭터 면담">
      {active && (
        <>
          <header className="dialogue-heading">
            <div><span className="dialogue-floor">B{state.floor} · 면담 기록</span><h2>{characters[active].name}</h2></div>
            <span>남은 질문 {remaining}회</span>
          </header>
          <p className="dialogue-introduction">{characters[active].introduction}</p>
          <p className="dialogue-clue"><strong>관찰 단서</strong> {characters[active].clue}</p>
          {preview && <p className="dialogue-clue">임시 응답 사용 중</p>}
          {active === 'criminal' && <p className="notice">{eventText.criminalWarning}</p>}
          <div className="dialogue-log" ref={log} role="log" aria-label="대화 기록">
            {characterOpeningLines(state, active).map((line, index) => (
              <p key={index} className="message character-message"><small>{line.speaker}</small>{line.text}</p>
            ))}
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
            <input id="question" aria-label="캐릭터에게 질문" value={question} onChange={event => setQuestion(event.target.value)}
              maxLength={100} disabled={pending || remaining === 0} placeholder="단서를 바탕으로 질문하세요" required />
            <button className="primary" disabled={pending || remaining === 0 || !question.trim()}>질문</button>
            <button type="button" disabled={pending} onClick={onNext}>{hasNext ? '다음 면담' : '탑승 선택'}</button>
          </form>
        </>
      )}
    </section>
  )
}
