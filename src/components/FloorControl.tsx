import { useState } from 'react'
import type { Floor } from '../types'
import { nextFloor } from '../game/roster'

export function canConfirmFloor(input: string, destination: Floor | undefined, disabled: boolean): boolean {
  return !disabled && destination !== undefined && (input === '' || Number(input) === destination)
}

export function FloorControl({ floor, disabled, onDepart }: {
  floor: Floor
  disabled: boolean
  onDepart: () => void
}) {
  const [input, setInput] = useState('')
  const destination = nextFloor(floor)
  if (destination === undefined) return null
  const label = destination === 1 ? '1F' : `B${destination}`
  const valid = canConfirmFloor(input, destination, disabled)
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

  return (
    <section className="floor-control" aria-label="승강기 층 조작판">
      <div className="floor-control-scene">
        <img src="/images/ui/elevator-panel.png" alt="승강기 문과 숫자 조작판" width={1670} height={942} />
        <div className="floor-control-display" aria-label="다음 정차층">
          <strong>{label}</strong>
        </div>
        <div className="floor-control-input" aria-live="polite" aria-label="입력한 층">
          {input || destination}
        </div>
        <div className="floor-keypad">
          {digits.map(digit => (
            <button key={digit} type="button" aria-label={digit} onClick={() => setInput(previous => (previous + digit).slice(0, 3))} />
          ))}
          <button type="button" aria-label="층 입력 지우기" onClick={() => setInput('')} />
          <button type="button" aria-label="0" onClick={() => setInput(previous => (previous + '0').slice(0, 3))} />
          <button className="floor-confirm" type="button" aria-label="OK 출발" disabled={!valid} onClick={onDepart} />
        </div>
      </div>
      <p className="muted" aria-live="polite">
        {disabled ? '허용 하중 초과' : !valid ? `${label}을 입력하세요.` : 'OK를 누르면 다음 층으로 출발합니다.'}
      </p>
    </section>
  )
}
