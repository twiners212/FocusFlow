import { useState } from "react"
import type { TimerSettings as TimerSettingsType } from "../types"
import { useTimer } from "../hooks/useTimer"
import { useLocalStorage } from "../hooks/useLocalStorage"
import { TimerDisplay } from "./TimerDisplay"
import { TimerControls } from "./TimerControls"
import { TimerSettings } from "./TimerSettings"
import { Card, CardContent } from "./ui/card"
import { Separator } from "./ui/separator"

const DEFAULT_SETTINGS: TimerSettingsType = {
  focusDuration: 25,
  shortBreakDuration: 5,
  longBreakDuration: 15,
  longBreakInterval: 4,
}

export function Timer() {
  const [savedSettings, setSavedSettings] = useLocalStorage<TimerSettingsType>(
    "focusflow-settings",
    DEFAULT_SETTINGS,
  )
  const [showSettings, setShowSettings] = useState(false)
  const { timeDisplay, progress, status, session, start, pause, reset, skipSession, settings } =
    useTimer(savedSettings)

  const handleSaveSettings = (newSettings: Partial<TimerSettingsType>) => {
    setSavedSettings((prev) => ({ ...prev, ...newSettings }))
  }

  return (
    <>
      <Card className="w-full max-w-md mx-auto">
        <CardContent className="flex flex-col items-center gap-6 pt-6">
          <TimerDisplay timeDisplay={timeDisplay} session={session} progress={progress} />
          <TimerControls
            status={status}
            onStart={start}
            onPause={pause}
            onReset={reset}
            onSkip={skipSession}
            onOpenSettings={() => setShowSettings(true)}
          />
          <Separator />
          <div className="text-xs text-muted-foreground text-center w-full">
            {settings.focusDuration}min focus · {settings.shortBreakDuration}min break · long break every {settings.longBreakInterval} sessions
          </div>
        </CardContent>
      </Card>
      <TimerSettings
        open={showSettings}
        onOpenChange={setShowSettings}
        settings={settings}
        onSave={handleSaveSettings}
      />
    </>
  )
}
