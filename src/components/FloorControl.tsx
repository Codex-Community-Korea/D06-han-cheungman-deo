import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import type { Floor, State } from '../types'
import { nextFloor } from '../game/roster'
import { canDepart } from '../game/load'
import { waitingPassengers } from '../game/reducer'
import { characters } from '../data/characters'
import { GameHud } from './GameHud'

export function canConfirmFloor(input: string, destination: Floor | undefined, disabled: boolean): boolean {
  return !disabled && destination !== undefined && (input === '' || Number(input) === destination)
}

export function FloorControl({ state, hidden, onDepart, onLookAround, children }: {
  state: State
  hidden?: boolean
  onDepart: () => void
  onLookAround?: () => void
  children?: ReactNode
}) {
  const [entry, setEntry] = useState({ floor: state.floor, value: '' })
  const input = entry.floor === state.floor ? entry.value : ''
  const destination = nextFloor(state.floor)
  const active = state.phase === 'intro' || state.phase === 'boarding' || state.phase === 'final'
  const open = state.phase === 'profiles' || state.phase === 'interview' || state.phase === 'boarding'
  const focus = state.phase === 'interview'
  const activeCharacter = open ? waitingPassengers(state)[0] : undefined
  const character = activeCharacter ? characters[activeCharacter] : undefined
  const bustPath = character?.bust
  const bustImage = useRef<HTMLImageElement>(null)
  const [decodedBust, setDecodedBust] = useState<string | undefined>()
  const showBust = focus && !!bustPath && decodedBust === bustPath

  useEffect(() => {
    const image = bustImage.current
    if (!image || !bustPath) return
    let cancelled = false
    image.decode().then(() => {
      if (!cancelled) setDecodedBust(bustPath)
    }).catch(() => {})
    return () => { cancelled = true }
  }, [bustPath])
  const preparingFinal = state.phase === 'boarding' && state.floor === 10
  const valid = canConfirmFloor(input, destination, !active || (!preparingFinal && !canDepart(state)))
  const label = (active && state.phase !== 'intro' && destination !== undefined ? destination : state.floor)
  const floorLabel = label === 1 ? '1F' : `B${label}`
  const backgroundFloor = state.phase === 'transit' || state.phase === 'cable' ? state.fromFloor ?? state.floor : state.floor
  const background = `/images/backgrounds/${backgroundFloor === 1 ? '1층' : `B${backgroundFloor}`}.png`
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
  const digitInput = (digit: string) => setEntry(previous => ({
    floor: state.floor, value: ((previous.floor === state.floor ? previous.value : '') + digit).slice(0, 3),
  }))

  if (state.phase === 'ending' && state.floor === 1) {
    return (
      <section className="floor-control" hidden={hidden} aria-label="지상 도착">
        <div className="floor-control-scene">
          <img src="/images/backgrounds/1-end.png" alt="지상에 도착한 대피소 출구" width={1672} height={941} />
          {children}
        </div>
      </section>
    )
  }

  return (
    <section className="floor-control" hidden={hidden} aria-label="승강기 운전실">
      <div className="floor-control-scene" data-doors-open={open} data-focus={focus} data-bust-visible={showBust}>
        <div className="floor-camera">
          <img className="floor-background" src={background} alt="" width={1672} height={941} />
          <img className="elevator-art" src="/images/ui/elevator-panel.png" alt="승강기 문과 숫자 조작판" width={1670} height={942} />
          <div className="doorway" aria-hidden="true">
            <img className="door-background" src={background} alt="" width={1672} height={941} />
            {character?.portrait && <img className="door-character door-character-full" src={character.portrait} alt="" />}
            {bustPath && <img className="door-character door-character-bust" ref={bustImage} src={bustPath} alt="" decoding="async" />}
            <img className="door-left" src="/images/ui/elevator-panel.png" alt="" width={1670} height={942} />
            <img className="door-right" src="/images/ui/elevator-panel.png" alt="" width={1670} height={942} />
          </div>
          <div className="floor-control-display" aria-label={active && state.phase !== 'intro' ? '다음 정차층' : '현재 층'}>
            <img src={`/images/ui/floor-displays/destination/${floorLabel}.png`} alt={floorLabel} width={140} height={124} />
          </div>
          <div className="floor-control-input" aria-live="polite" aria-label="입력한 층">
            {active ? input || destination : state.phase === 'transit' ? '이동 중' : ''}
          </div>
          {active && <div className="floor-keypad">
            {digits.map(digit => (
              <button key={digit} type="button" aria-label={digit} onClick={() => digitInput(digit)} />
            ))}
            <button type="button" aria-label="층 입력 지우기" onClick={() => setEntry({ floor: state.floor, value: '' })} />
            <button type="button" aria-label="0" onClick={() => digitInput('0')} />
            <button className="floor-confirm" type="button" aria-label={preparingFinal ? 'OK 최종 선택' : 'OK 출발'} disabled={!valid} onClick={onDepart} />
          </div>}
          {active && !valid && (
            <p className="floor-control-status" role="alert">
              {!canDepart(state) ? '허용 하중 초과' : `${destination === 1 ? '1F' : `B${destination}`} 입력 필요`}
            </p>
          )}
          {onLookAround && <button className="camera-controls" type="button" onClick={onLookAround}>주변 보기</button>}
        </div>
        <GameHud state={state} />
        {children}
      </div>
    </section>
  )
}
