import { useEffect, useRef } from 'react'
import type { Phase } from '../types'

const sounds = {
  step: { file: '/audio/sfx/step.wav', volume: .48 },
  arrival: { file: '/audio/sfx/floor-arrival.wav', volume: .65 },
  cable: { file: '/audio/sfx/cable-strain.wav', volume: .6 },
} as const

type Sound = keyof typeof sounds

export function soundForPhase(phase: Phase): Sound | undefined {
  if (phase === 'profiles') return 'arrival'
  if (phase === 'cable' || phase === 'falling') return 'cable'
}

export function musicForPhase(phase: Phase) {
  return phase === 'title' ? '/audio/bgm/title.wav' : '/audio/bgm/interview.wav'
}

export function useGameAudio(phase: Phase, enabled: boolean, quiet: boolean) {
  const play = useRef<(sound: Sound) => void>(() => {})
  const music = useRef<HTMLAudioElement | null>(null)
  const track = musicForPhase(phase)

  useEffect(() => {
    if (!enabled) return
    let context: AudioContext | undefined
    let ready: Promise<void> | undefined
    let disposed = false
    const buffers = new Map<Sound, Promise<AudioBuffer>>()
    const player = new Audio()
    player.loop = true
    player.volume = .3
    music.current = player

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

    function handleInteraction() {
      if (player.paused && player.getAttribute('src')) void player.play().catch(() => {})
      try {
        if (!context) {
          context = new AudioContext()
          ready = context.resume()
          void ready.catch(() => {})
          for (const sound of Object.keys(sounds) as Sound[]) void load(sound, context).catch(() => {})
        } else if (context.state === 'suspended') {
          ready = context.resume()
          void ready.catch(() => {})
        }
      } catch {
        // Audio support does not block game controls.
      }
    }

    document.addEventListener('pointerdown', handleInteraction, true)
    document.addEventListener('keydown', handleInteraction, true)
    return () => {
      disposed = true
      document.removeEventListener('pointerdown', handleInteraction, true)
      document.removeEventListener('keydown', handleInteraction, true)
      player.pause()
      music.current = null
      play.current = () => {}
      if (context) void context.close().catch(() => {})
    }
  }, [enabled])

  useEffect(() => {
    if (!enabled || !music.current) return
    const player = music.current
    player.src = track
    void player.play().catch(() => {})
  }, [track, enabled])

  useEffect(() => {
    const sound = soundForPhase(phase)
    if (enabled && sound) play.current(sound)
  }, [phase, enabled])

  useEffect(() => {
    if (music.current) music.current.muted = quiet || phase === 'falling'
  }, [quiet, phase, enabled])

  return play
}
