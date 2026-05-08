import { useState, useRef, useCallback } from "react"
import type { AmbienceSound, SoundState } from "../types"

function createNoiseBuffer(ctx: AudioContext, duration: number) {
  const sampleRate = ctx.sampleRate
  const length = sampleRate * duration
  const buffer = ctx.createBuffer(1, length, sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1
  }
  return buffer
}

interface SoundGraph {
  source: AudioScheduledSourceNode
  output: AudioNode
}

function createRainNode(ctx: AudioContext): SoundGraph {
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 4)
  noise.loop = true
  noise.start()

  const lp = ctx.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.value = 2000

  const hp = ctx.createBiquadFilter()
  hp.type = "highpass"
  hp.frequency.value = 200

  const gain = ctx.createGain()
  gain.gain.value = 0.5

  noise.connect(lp)
  lp.connect(hp)
  hp.connect(gain)

  return { source: noise, output: gain }
}

function createCafeNode(ctx: AudioContext): SoundGraph {
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 4)
  noise.loop = true
  noise.start()

  const bp = ctx.createBiquadFilter()
  bp.type = "bandpass"
  bp.frequency.value = 800
  bp.Q.value = 0.5

  const gain = ctx.createGain()
  gain.gain.value = 0.3

  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.3
  lfo.type = "sine"
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 0.15
  lfo.connect(lfoGain)
  lfoGain.connect(gain.gain)
  lfo.start()

  noise.connect(bp)
  bp.connect(gain)

  return { source: noise, output: gain }
}

function createForestNode(ctx: AudioContext): SoundGraph {
  const noise = ctx.createBufferSource()
  noise.buffer = createNoiseBuffer(ctx, 4)
  noise.loop = true
  noise.start()

  const lp = ctx.createBiquadFilter()
  lp.type = "lowpass"
  lp.frequency.value = 600

  const hp = ctx.createBiquadFilter()
  hp.type = "highpass"
  hp.frequency.value = 80

  const gain = ctx.createGain()
  gain.gain.value = 0.4

  const lfo = ctx.createOscillator()
  lfo.frequency.value = 0.1
  lfo.type = "sine"
  const lfoGain = ctx.createGain()
  lfoGain.gain.value = 0.2
  lfo.connect(lfoGain)
  lfoGain.connect(gain.gain)
  lfo.start()

  noise.connect(lp)
  lp.connect(hp)
  hp.connect(gain)

  return { source: noise, output: gain }
}

const creators: Record<string, (ctx: AudioContext) => SoundGraph> = {
  rain: createRainNode,
  cafe: createCafeNode,
  forest: createForestNode,
}

export function useAmbience(sounds: AmbienceSound[]) {
  const [soundStates, setSoundStates] = useState<Record<string, SoundState>>(() =>
    Object.fromEntries(sounds.map((s) => [s.id, { isPlaying: false, volume: 0.5 }]))
  )
  const ctxRef = useRef<AudioContext | null>(null)
  const nodesRef = useRef<Record<string, { source: AudioScheduledSourceNode; gain: GainNode }>>({})

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      ctxRef.current = new AudioContext()
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume()
    }
    return ctxRef.current
  }, [])

  const toggle = useCallback(
    (id: string) => {
      const current = soundStates[id]
      if (!current) return

      if (current.isPlaying) {
        const node = nodesRef.current[id]
        if (node) {
          try { node.source.stop() } catch { }
          node.source.disconnect()
          node.gain.disconnect()
        }
        delete nodesRef.current[id]
        setSoundStates((prev) => ({ ...prev, [id]: { ...prev[id], isPlaying: false } }))
      } else {
        const ctx = getCtx()
        const creator = creators[id]
        if (!creator) return

        const { source, output } = creator(ctx)
        const gain = ctx.createGain()
        gain.gain.value = current.volume

        output.connect(gain)
        gain.connect(ctx.destination)

        nodesRef.current[id] = { source, gain }
        setSoundStates((prev) => ({ ...prev, [id]: { ...prev[id], isPlaying: true } }))
      }
    },
    [soundStates, getCtx],
  )

  const setVolume = useCallback((id: string, volume: number) => {
    setSoundStates((prev) => {
      const current = prev[id]
      if (!current) return prev
      const node = nodesRef.current[id]
      if (node) {
        node.gain.gain.value = volume
      }
      return { ...prev, [id]: { ...current, volume } }
    })
  }, [])

  const stopAll = useCallback(() => {
    for (const id of Object.keys(nodesRef.current)) {
      const node = nodesRef.current[id]
      if (node) {
        try { node.source.stop() } catch { }
        node.source.disconnect()
        node.gain.disconnect()
      }
    }
    nodesRef.current = {}
    setSoundStates((prev) => {
      const next = { ...prev }
      for (const id of Object.keys(next)) {
        next[id] = { ...next[id], isPlaying: false }
      }
      return next
    })
  }, [])

  return { soundStates, toggle, setVolume, stopAll }
}
