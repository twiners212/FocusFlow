import { useState, useRef, useCallback, useEffect } from "react"
import type { TimerStatus, SessionType, TimerSettings } from "../types"

const DEFAULT_SETTINGS: TimerSettings = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

export function useTimer(initialSettings?: Partial<TimerSettings>) {
  const settingsRef = useRef<TimerSettings>({ ...DEFAULT_SETTINGS, ...initialSettings })
  settingsRef.current = { ...DEFAULT_SETTINGS, ...initialSettings }

  const [status, setStatus] = useState<TimerStatus>("idle")
  const [session, setSession] = useState<SessionType>("focus")
  const [timeLeft, setTimeLeft] = useState(settingsRef.current.focusDuration * 60)
  const [completedSessions, setCompletedSessions] = useState(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const chimeRef = useRef<HTMLAudioElement | null>(null)
  const statusRef = useRef(status)
  const sessionRef = useRef(session)
  const completedRef = useRef(completedSessions)

  statusRef.current = status
  sessionRef.current = session
  completedRef.current = completedSessions

  const playChime = useCallback(() => {
    try {
      if (!chimeRef.current) {
        chimeRef.current = new Audio("/audio/chime.wav")
      }
      chimeRef.current.currentTime = 0
      chimeRef.current.play().catch(() => { })
    } catch { }
  }, [])

  const tick = useCallback(() => {
    setTimeLeft((prev) => {
      if (prev > 1) return prev - 1

      playChime()

      const s = sessionRef.current
      const completed = s === "focus" ? completedRef.current + 1 : completedRef.current
      completedRef.current = completed

      let nextSession: SessionType
      if (s === "focus") {
        nextSession = completed % settingsRef.current.longBreakInterval === 0 ? "longBreak" : "shortBreak"
        setCompletedSessions(completed)
      } else {
        nextSession = "focus"
      }

      sessionRef.current = nextSession
      setSession(nextSession)

      switch (nextSession) {
        case "focus": return settingsRef.current.focusDuration * 60
        case "shortBreak": return settingsRef.current.shortBreakDuration * 60
        case "longBreak": return settingsRef.current.longBreakDuration * 60
      }
    })
  }, [playChime])

  useEffect(() => {
    if (status === "running") {
      intervalRef.current = setInterval(tick, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [status, tick])

  const start = useCallback(() => {
    if (statusRef.current === "paused") {
      setStatus("running")
      return
    }
    setStatus("running")
  }, [])

  const pause = useCallback(() => {
    setStatus("paused")
  }, [])

  const reset = useCallback(() => {
    setStatus("idle")
    setSession("focus")
    sessionRef.current = "focus"
    setTimeLeft(settingsRef.current.focusDuration * 60)
    setCompletedSessions(0)
    completedRef.current = 0
  }, [])

  const skipSession = useCallback(() => {
    setTimeLeft(0)
  }, [])

  const updateSettings = useCallback((newSettings: Partial<TimerSettings>) => {
    settingsRef.current = { ...settingsRef.current, ...newSettings }
  }, [])

  const progress =
    timeLeft /
    (session === "focus"
      ? settingsRef.current.focusDuration * 60
      : session === "shortBreak"
        ? settingsRef.current.shortBreakDuration * 60
        : settingsRef.current.longBreakDuration * 60)

  return {
    timeDisplay: formatTime(timeLeft),
    timeLeft,
    progress,
    status,
    session,
    completedSessions,
    settings: settingsRef.current,
    start,
    pause,
    reset,
    skipSession,
    updateSettings,
  }
}
