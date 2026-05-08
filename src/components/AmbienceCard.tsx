import type { AmbienceSound, SoundState } from "../types"
import { Slider } from "./ui/slider"

interface Props {
  sound: AmbienceSound
  state: SoundState
  onToggle: () => void
  onVolumeChange: (volume: number) => void
}

export function AmbienceCard({ sound, state, onToggle, onVolumeChange }: Props) {
  return (
    <button
      onClick={onToggle}
      className={`flex items-center gap-3 rounded-lg border p-3 text-left transition-all hover:bg-accent ${
        state.isPlaying ? "border-primary bg-primary/5" : "border-border"
      }`}
    >
      <span className="text-2xl">{sound.icon}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{sound.label}</span>
          <span className={`text-xs ${state.isPlaying ? "text-primary" : "text-muted-foreground"}`}>
            {state.isPlaying ? "Playing" : "Off"}
          </span>
        </div>
        <div className="mt-1" onClick={(e) => e.stopPropagation()}>
          <Slider
            value={[Math.round(state.volume * 100)]}
            onValueChange={([v]) => onVolumeChange(v / 100)}
          />
        </div>
      </div>
    </button>
  )
}
