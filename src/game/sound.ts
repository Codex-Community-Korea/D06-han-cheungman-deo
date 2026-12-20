import { useEffect, useRef } from 'react'
import type { Phase } from '../types'

const sounds = {
  button: { file: '/audio/sfx/button.wav', volume: .35 },
  arrival: { file: '/audio/sfx/floor-arrival.wav', volume: .65 },
  cable: { file: '/audio/sfx/cable-strain.wav', volume: .6 },
} as const

type Sound = keyof typeof sounds

export function soundForPhase(phase: Phase): Sound | undefined {
  if (phase === 'profiles') return 'arrival'
  if (phase === 'cable') return 'cable'
}

export function useSoundEffects(phase: Phase, enabled: boolean) {
  const play = useRef<(sound: Sound) => void>(() => {})

  useEffect(() => {
    if (!enabled) return
    let context: AudioContext | undefined
    let ready: Promise<void> | undefined
    let disposed = false
    const buffers = new Map<Sound, Promise<AudioBuffer>>()

    function load(sound: Sound, audio: AudioContext) {
      const cached = buffers.get(sound)
      if (cached) return cached
      const buffer = fetch(sounds[sound].file).then(response => {
        if (!response.ok) throw new Error('Sound unavailable')
        return response.arrayBuffer()
      }).then(data => audio.decodeAudioData(data))
      buffers.set(sound, buffer)
      return buffer
    }

    play.current = sound => {
      if (!context) return
      const audio = context
      void Promise.all([ready, load(sound, audio)]).then(([, buffer]) => {
        if (disposed || audio.state !== 'running') return
        const source = audio.createBufferSource()
        const gain = audio.createGain()
        source.buffer = buffer
        gain.gain.value = sounds[sound].volume
        source.connect(gain).connect(audio.destination)
        source.start()
      }).catch(() => {})
    }

    function handleClick(event: MouseEvent) {
      if (!(event.target instanceof Element) || !event.target.closest('button:not(:disabled)')) return
      try {
        if (!context) {
          context = new AudioContext()
          ready = context.resume()
          for (const sound of Object.keys(sounds) as Sound[]) void load(sound, context).catch(() => {})
        } else if (context.state === 'suspended') {
          ready = context.resume()
        }
        play.current('button')
      } catch {
        // Audio support does not block game controls.
      }
    }

    document.addEventListener('click', handleClick, true)
    return () => {
      disposed = true
      document.removeEventListener('click', handleClick, true)
      play.current = () => {}
      if (context) void context.close().catch(() => {})
    }
  }, [enabled])

  useEffect(() => {
    const sound = soundForPhase(phase)
    if (enabled && sound) play.current(sound)
  }, [phase, enabled])
}
