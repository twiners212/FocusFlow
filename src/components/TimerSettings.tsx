import { useState } from "react"
import type { TimerSettings as TimerSettingsType } from "../types"
import { Dialog, DialogHeader, DialogTitle } from "./ui/dialog"
import { Button } from "./ui/button"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  settings: TimerSettingsType
  onSave: (settings: Partial<TimerSettingsType>) => void
}

export function TimerSettings({ open, onOpenChange, settings, onSave }: Props) {
  const [focus, setFocus] = useState(String(settings.focusDuration))
  const [shortBreak, setShortBreak] = useState(String(settings.shortBreakDuration))
  const [longBreak, setLongBreak] = useState(String(settings.longBreakDuration))
  const [interval, setInterval] = useState(String(settings.longBreakInterval))

  const handleSave = () => {
    onSave({
      focusDuration: Math.max(1, Number(focus) || 25),
      shortBreakDuration: Math.max(1, Number(shortBreak) || 5),
      longBreakDuration: Math.max(1, Number(longBreak) || 15),
      longBreakInterval: Math.max(1, Number(interval) || 4),
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>Timer Settings</DialogTitle>
      </DialogHeader>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Focus Duration (min)</label>
          <input
            type="number"
            min={1}
            max={120}
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Short Break (min)</label>
          <input
            type="number"
            min={1}
            max={30}
            value={shortBreak}
            onChange={(e) => setShortBreak(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Long Break (min)</label>
          <input
            type="number"
            min={1}
            max={60}
            value={longBreak}
            onChange={(e) => setLongBreak(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Long Break Interval (sessions)</label>
          <input
            type="number"
            min={1}
            max={10}
            value={interval}
            onChange={(e) => setInterval(e.target.value)}
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <Button onClick={handleSave} className="w-full">
          Save
        </Button>
      </div>
    </Dialog>
  )
}
