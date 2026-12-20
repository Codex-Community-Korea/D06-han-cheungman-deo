import type { CSSProperties } from 'react'
import './elevator-hud.css'

type ElevatorHudProps = {
  durability: number
  loadKg: number
  capacityKg: number
}

type GaugeProps = {
  label: string
  text: string
  extendedText?: string
  value: number
  max: number
  warning: boolean
  over?: boolean
}

function Gauge({ label, text, extendedText, value, max, warning, over }: GaugeProps) {
  const style = { '--onemf-fill': `${(value / max) * 100}%` } as CSSProperties

  return (
    <div
      className="onemf-hud__gauge"
      data-warning={warning || undefined}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={extendedText ?? text}
    >
      <div className="onemf-hud__readout" aria-hidden="true">
        <span>{label}</span>
        <strong className="onemf-hud__number">{text}</strong>
        {over && <span className="onemf-hud__over">초과</span>}
      </div>
      <div className="onemf-hud__track" style={style} aria-hidden="true" />
    </div>
  )
}

export function ElevatorHud({ durability, loadKg, capacityKg }: ElevatorHudProps) {
  const integrity = Math.max(0, Math.min(100, durability))
  const limit = Math.max(0, capacityKg)
  const load = Math.max(0, loadKg)
  const over = load > limit

  return (
    <aside className="onemf-hud" aria-label="엘리베이터 상태">
      <Gauge label="내구도" text={`${integrity}%`} value={integrity} max={100} warning={integrity <= 25} />
      <Gauge
        label="하중"
        text={`${load} / ${limit} kg`}
        extendedText={`${load} kg, 허용 하중 ${limit} kg${over ? ', 허용 하중 초과' : ''}`}
        value={Math.min(load, limit)}
        max={limit || 1}
        warning={over}
        over={over}
      />
    </aside>
  )
}
