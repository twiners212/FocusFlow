export type TimerStatus = "idle" | "running" | "paused"
export type SessionType = "focus" | "shortBreak" | "longBreak"

export interface TimerSettings {
  focusDuration: number
  shortBreakDuration: number
  longBreakDuration: number
  longBreakInterval: number
}

export interface AmbienceSound {
  id: string
  label: string
  src: string
  icon: string
}

export interface SoundState {
  isPlaying: boolean
  volume: number
}
