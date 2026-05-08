import type { AmbienceSound } from "../types"
import { useAmbience } from "../hooks/useAmbience"
import { AmbienceCard } from "./AmbienceCard"

const SOUNDS: AmbienceSound[] = [
  { id: "rain", label: "Rain", src: "/audio/rain.wav", icon: "🌧️" },
  { id: "cafe", label: "Cafe", src: "/audio/cafe.wav", icon: "☕" },
  { id: "forest", label: "Forest", src: "/audio/forest.wav", icon: "🌲" },
]

export function AmbiencePlayer() {
  const { soundStates, toggle, setVolume } = useAmbience(SOUNDS)

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-medium text-muted-foreground uppercase tracking-widest">
        Ambience
      </h3>
      <div className="grid gap-2">
        {SOUNDS.map((sound) => (
          <AmbienceCard
            key={sound.id}
            sound={sound}
            state={soundStates[sound.id]}
            onToggle={() => toggle(sound.id)}
            onVolumeChange={(v) => setVolume(sound.id, v)}
          />
        ))}
      </div>
    </div>
  )
}
