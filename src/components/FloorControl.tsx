import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import type { Floor, State } from '../types'
import { floorBackground, nextFloor, travelBackground } from '../game/roster'
import { canDepart, mechanicWillFollow } from '../game/load'
import { interviewTarget, waitingPassengers } from '../game/reducer'
import type { PassengerMotion } from '../game/passengerMotion'
import { characters } from '../data/characters'
import { GameHud } from './GameHud'
import { canEnterFloor, FloorDisplay } from './FloorDisplay'

export function canConfirmFloor(input: string, destination: Floor | undefined, disabled: boolean): boolean {
  return !disabled && destination !== undefined && (input === '' || Number(input) === destination)
}

function MovingPassenger({ motion }: { motion: PassengerMotion }) {
  const farewell = motion.kind === 'farewell'
  const character = characters[farewell ? 'mechanic' : motion.action.id]
  return (
    <div className={farewell ? 'moving-passenger greed-farewell-father' : 'moving-passenger'} aria-hidden="true">
      <img className="passenger-front" src={character.portrait} alt="" />
      {motion.showBack && <img className="passenger-back" src={character.back} alt="" />}
    </div>
  )
}

export function FloorControl({ state, motion, closing, input, travelFloor, onInput, hidden, onDepart, onLookAround, children }: {
  state: State
  motion?: PassengerMotion
  closing?: boolean
  input: string
  travelFloor?: number
  onInput: (value: string) => void
  hidden?: boolean
  onDepart: () => void
  onLookAround?: () => void
  children?: ReactNode
}) {
  const destination = nextFloor(state.floor)
  const active = canEnterFloor(state)
  const farewell = motion?.kind === 'farewell'
  const open = state.phase === 'final' || state.phase === 'profiles' || state.phase === 'interview' || state.phase === 'boarding'
  const focus = state.phase === 'interview'
  const activeCharacter = focus ? interviewTarget(state) : open && state.phase !== 'final' ? waitingPassengers(state)[0] : undefined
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
  const canConfirmDeparture = preparingFinal || canDepart(state) || mechanicWillFollow(state)
  const valid = canConfirmFloor(input, destination, !active || !canConfirmDeparture)
  const moving = state.phase === 'transit' || state.phase === 'falling'
  const backgroundFloor = state.phase === 'transit' || state.phase === 'cable' ? state.fromFloor ?? state.floor : state.floor
  const background = floorBackground(backgroundFloor)
  const digits = ['1', '2', '3', '4', '5', '6', '7', '8', '9']
  const digitInput = (digit: string) => onInput((input + digit).slice(0, 3))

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
      <div className="floor-control-scene" inert={!!motion} data-motion={motion?.kind} data-quick={motion?.quick || undefined} data-doors-open={open && !closing} data-focus={focus} data-bust-visible={showBust}>
        <div className="floor-camera" style={moving ? { '--shaft-wall': `url('${travelBackground}')` } as CSSProperties : undefined}>
          <img className="floor-background" src={background} alt="" width={1672} height={941} />
          {moving && <div className="travel-shaft" aria-hidden="true" />}
          <img className="elevator-art" src="/images/backgrounds/ele_front.png" alt="승강기 문과 숫자 조작판" width={1254} height={1254} />
          <div className="doorway" aria-hidden="true">
            <img className="door-background" src={background} alt="" width={1672} height={941} />
            {moving && <div className="travel-shaft" aria-hidden="true" />}
            {!motion && character?.portrait && <img className="door-character door-character-full" src={character.portrait} alt="" />}
            {bustPath && <img className="door-character door-character-bust" ref={bustImage} src={bustPath} alt="" decoding="async" />}
            {(farewell || (state.phase === 'falling' && state.greed)) && <>
              {farewell ? <MovingPassenger motion={motion} /> :
                <img className="door-character greed-farewell-father" src={characters.mechanic.portrait} alt="" />}
              <img className="door-character greed-farewell-daughter" src={characters.yujin.portrait} alt="" />
            </>}
            <img className="door-left" src="/images/backgrounds/ele_front.png" alt="" width={1254} height={1254} />
            <img className="door-right" src="/images/backgrounds/ele_front.png" alt="" width={1254} height={1254} />
          </div>
          {motion && !farewell && <MovingPassenger motion={motion} />}
          <FloorDisplay state={state} input={input} travelFloor={travelFloor} />
          {active && <div className="floor-keypad">
            {digits.map(digit => (
              <button key={digit} type="button" aria-label={digit} onClick={() => digitInput(digit)} />
            ))}
            <button type="button" aria-label="층 입력 지우기" onClick={() => onInput('')} />
            <button type="button" aria-label="0" onClick={() => digitInput('0')} />
            <button className="floor-confirm" type="button" aria-label={preparingFinal ? 'OK 최종 선택' : 'OK 출발'} disabled={!valid} onClick={onDepart} />
          </div>}
          {active && !valid && (
            <p className="floor-control-status" role="alert">
              {!canConfirmDeparture ? '허용 하중 초과' : `${destination === 1 ? '1F' : `B${destination}`} 입력 필요`}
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
