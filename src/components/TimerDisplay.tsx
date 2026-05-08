import type { SessionType } from "../types"

interface Props {
  timeDisplay: string
  session: SessionType
}

const sessionLabels: Record<SessionType, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

export function TimerDisplay({ timeDisplay, session }: Props) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
        {sessionLabels[session]}
      </span>
      <span className="text-7xl sm:text-8xl font-bold tabular-nums tracking-tight leading-none">
        {timeDisplay}
      </span>
    </div>
  )
}
