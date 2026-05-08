import type { SessionType } from "../types"

interface Props {
  timeDisplay: string
  session: SessionType
  progress: number
}

const sessionLabels: Record<SessionType, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
}

const sessionColors: Record<SessionType, string> = {
  focus: "text-foreground",
  shortBreak: "text-green-500",
  longBreak: "text-blue-500",
}

export function TimerDisplay({ timeDisplay, session, progress }: Props) {
  const circumference = 2 * Math.PI * 120
  const offset = circumference * (1 - progress)

  return (
    <div className="relative flex flex-col items-center">
      <svg className="absolute -rotate-90" width="280" height="280" viewBox="0 0 280 280">
        <circle cx="140" cy="140" r="120" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
        <circle
          cx="140"
          cy="140"
          r="120"
          fill="none"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className={`transition-all duration-1000 ease-linear ${sessionColors[session]}`}
        />
      </svg>
      <div className="flex flex-col items-center gap-1 z-10">
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
          {sessionLabels[session]}
        </span>
        <span className="text-7xl sm:text-8xl font-bold tabular-nums tracking-tight leading-none">
          {timeDisplay}
        </span>
      </div>
    </div>
  )
}
