import { useState, useRef, useCallback } from "react"
import type { AmbienceSound, SoundState } from "../types"

export function useAmbience(sounds: AmbienceSound[]) {
  const [soundStates, setSoundStates] = useState<Record<string, SoundState>>(() =>
    Object.fromEntries(sounds.map((s) => [s.id, { isPlaying: false, volume: 0.5 }]))
  )
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({})

  const toggle = useCallback((id: string) => {
    setSoundStates((prev) => {
      const current = prev[id]
      if (!current) return prev

      if (current.isPlaying) {
        audioRefs.current[id]?.pause()
        return { ...prev, [id]: { ...current, isPlaying: false } }
      } else {
        const sound = sounds.find((s) => s.id === id)
        if (!sound) return prev

        if (!audioRefs.current[id]) {
          audioRefs.current[id] = new Audio(sound.src)
          audioRefs.current[id].loop = true
        }
        const audio = audioRefs.current[id]
        audio.volume = current.volume
        audio.currentTime = 0
        audio.play().catch(() => { })
        return { ...prev, [id]: { ...current, isPlaying: true } }
      }
    })
  }, [sounds])

  const setVolume = useCallback((id: string, volume: number) => {
    setSoundStates((prev) => {
      const current = prev[id]
      if (!current) return prev
      if (audioRefs.current[id]) {
        audioRefs.current[id].volume = volume
      }
      return { ...prev, [id]: { ...current, volume } }
    })
  }, [])

  const stopAll = useCallback(() => {
    setSoundStates((prev) => {
      const next = { ...prev }
      for (const id of Object.keys(next)) {
        next[id] = { ...next[id], isPlaying: false }
        audioRefs.current[id]?.pause()
      }
      return next
    })
  }, [])

  return { soundStates, toggle, setVolume, stopAll }
}
