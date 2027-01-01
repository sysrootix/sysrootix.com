"use client"

/**
 * Interface sound cues. Every control answers a press with a short cue that is computed in the browser
 * (no files, no dependencies), dark and quiet by design, and globally mutable.
 *
 *   import { play } from "@/lib/sound"
 *   play("tap")                 // any button
 *   play("select", { index })   // a list row, stepped by its position
 *   play("toggleOn")            // switch or checkbox going on
 *
 * A cue is a short score of strikes and breaths, played on one instrument: a small wooden block.
 */

export type SoundName =
  | "tap"
  | "select"
  | "destructive"
  | "toggleOn"
  | "toggleOff"
  | "open"
  | "close"
  | "swoosh"
  | "tick"
  | "sliderTick"
  | "key"
  | "erase"
  | "success"
  | "error"
  | "warning"
  | "copy"
  | "notification"
  | "chirp"
  | "command"
  | "blocked"

/** `[hz, start s, ring s, level, attack s]`. `hz` 0 is a breath of air instead of a struck note. */
type Hit = [hz: number, at: number, ring: number, level: number, attack?: number]

const SCORE: Record<SoundName, Hit[]> = {
  tap: [[420, 0, 0.045, 1]],
  select: [[520, 0, 0.04, 0.7]],
  destructive: [[196, 0, 0.11, 1.2], [147, 0.012, 0.13, 0.8]],
  toggleOn: [[392, 0, 0.04, 0.6], [587, 0.055, 0.07, 0.8]],
  toggleOff: [[587, 0, 0.04, 0.6], [392, 0.055, 0.07, 0.8]],
  open: [[294, 0, 0.09, 0.55, 0.012], [440, 0.045, 0.1, 0.45, 0.012]],
  close: [[440, 0, 0.06, 0.4, 0.008], [294, 0.045, 0.09, 0.5, 0.008]],
  swoosh: [[0, 0, 0.16, 0.55, 0.05], [330, 0.09, 0.07, 0.35]],
  tick: [[660, 0, 0.016, 0.45]],
  sliderTick: [[784, 0, 0.01, 0.25]],
  key: [[494, 0, 0.035, 0.65]],
  erase: [[370, 0, 0.03, 0.55], [277, 0.022, 0.04, 0.45]],
  success: [[523, 0, 0.16, 0.75], [784, 0.1, 0.3, 0.8]],
  error: [[233, 0, 0.12, 1], [175, 0.11, 0.2, 1]],
  warning: [[392, 0, 0.08, 0.7], [392, 0.13, 0.11, 0.7]],
  copy: [[659, 0, 0.022, 0.6], [880, 0.065, 0.035, 0.6]],
  notification: [[659, 0, 0.24, 0.55, 0.006], [988, 0.1, 0.36, 0.45, 0.006]],
  chirp: [[587, 0, 0.022, 0.5], [784, 0.03, 0.03, 0.45]],
  command: [[784, 0, 0.022, 0.5], [523, 0.045, 0.07, 0.65]],
  blocked: [[131, 0, 0.05, 0.7], [131, 0.07, 0.05, 0.5]],
}

// The instrument. A small wooden block: a clear pitch with two quickly dying overtones.
/** Overtones of one strike: `[frequency ratio, level, ring ratio]`. */
const PARTIALS = [[1, 1, 1], [2.76, 0.22, 0.35], [5.4, 0.07, 0.18]]
/** The contact noise: band centre in Hz, level and length in seconds. */
const TOUCH = { hz: 1500, q: 0.9, level: 0.3, ring: 0.005 }
/** Shortest attack in seconds. */
const ATTACK = 0.0015
/** Everything above this is rolled off. */
const LOWPASS = 3200

/** Peak amplitude of a level-1 strike. */
const LEVEL = 0.085

/** One-pole-pair filter (RBJ cookbook), applied in place. */
function biquad(data: Float32Array, rate: number, kind: "lowpass" | "bandpass", hz: number, q: number) {
  const w = (2 * Math.PI * Math.min(hz, rate * 0.45)) / rate
  const alpha = Math.sin(w) / (2 * q)
  const cos = Math.cos(w)
  const b0 = kind === "lowpass" ? (1 - cos) / 2 : alpha
  const b1 = kind === "lowpass" ? 1 - cos : 0
  const b2 = kind === "lowpass" ? (1 - cos) / 2 : -alpha
  const a0 = 1 + alpha
  let x1 = 0
  let x2 = 0
  let y1 = 0
  let y2 = 0
  for (let i = 0; i < data.length; i++) {
    const x = data[i]
    const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * cos * y1 - (1 - alpha) * y2) / a0
    x2 = x1
    x1 = x
    y2 = y1
    y1 = y
    data[i] = y
  }
}

/** Seeded noise, so a cue is the same every time it is built. */
function noise(length: number, seed: number) {
  const out = new Float32Array(length)
  let s = seed
  for (let i = 0; i < length; i++) {
    s = (s * 16807) % 2147483647
    out[i] = (s / 2147483647) * 2 - 1
  }
  return out
}

/** Computes one cue as mono samples. Pure: no audio device needed, so it can be rendered to a file. */
export function renderCue(name: SoundName, rate: number): Float32Array {
  const hits = SCORE[name]
  const total = Math.max(...hits.map(([, at, ring, , attack = 0]) => at + Math.max(attack, ATTACK) + ring * 1.2))
  const out = new Float32Array(Math.ceil((total + 0.01) * rate))

  hits.forEach(([hz, at, ring, level, attack = 0], n) => {
    const start = Math.round(at * rate)
    const rise = Math.max(attack, ATTACK)

    if (hz === 0) {
      const air = noise(Math.ceil((rise + ring) * rate), 7 + n)
      biquad(air, rate, "lowpass", 700, 0.7)
      for (let i = 0; i < air.length && start + i < out.length; i++) {
        const t = i / rate
        const env = t < rise ? (t / rise) ** 2 : Math.exp((-5 * (t - rise)) / ring)
        out[start + i] += air[i] * env * level * LEVEL * 1.4
      }
      return
    }

    for (const [ratio, gain, share] of PARTIALS) {
      const decay = ring * share
      const length = Math.ceil((rise + decay * 1.2) * rate)
      let phase = 0
      for (let i = 0; i < length && start + i < out.length; i++) {
        const t = i / rate
        // -60 dB at `decay` seconds after the attack.
        const env = t < rise ? t / rise : Math.exp((-6.9 * (t - rise)) / decay)
        phase += (2 * Math.PI * hz * ratio) / rate
        out[start + i] += Math.sin(phase) * env * gain * level * LEVEL
      }
    }

    const click = noise(Math.ceil(TOUCH.ring * 3 * rate), 31 + n)
    biquad(click, rate, "bandpass", TOUCH.hz, TOUCH.q)
    for (let i = 0; i < click.length && start + i < out.length; i++) {
      const env = Math.min(1, i / (0.001 * rate)) * Math.exp((-4 * i) / (TOUCH.ring * rate))
      out[start + i] += click[i] * env * TOUCH.level * level * LEVEL
    }
  })

  biquad(out, rate, "lowpass", LOWPASS, 0.6)
  // Fade the last 4 ms so a cue never ends on a step.
  const fade = Math.ceil(0.004 * rate)
  for (let i = 0; i < fade && i < out.length; i++) out[out.length - 1 - i] *= i / fade
  return out
}

const STORAGE_KEY = "sx-sound"
const listeners = new Set<(on: boolean) => void>()
// На сайте-визитке звук выключен, пока человек сам его не включит в шапке.
function readEnabled() {
  if (typeof window === "undefined") return false
  try {
    return localStorage.getItem(STORAGE_KEY) === "on"
  } catch {
    return false
  }
}
let enabled = readEnabled()
let context: AudioContext | null = null
const buffers = new Map<SoundName, AudioBuffer>()
let lastDrag = 0

export function isSoundOn() {
  return enabled
}

export function setSoundOn(on: boolean) {
  enabled = on
  try {
    localStorage.setItem(STORAGE_KEY, on ? "on" : "off")
  } catch {
    // Not persisted; the choice still holds for this page.
  }
  listeners.forEach((l) => l(on))
}

export function onSoundChange(listener: (on: boolean) => void) {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}

/** Major pentatonic, in semitones: rows of a list step up through it and then hold, so nothing squeaks. */
const STEPS = [0, 2, 4, 7, 9]

/**
 * Play a cue. `index` steps a list cue (select, key) up by position, within one octave.
 * Reduced motion is not a mute signal: sound has its own switch.
 */
export function play(name: SoundName, { index = 0 }: { index?: number } = {}) {
  if (!enabled || typeof window === "undefined" || !window.AudioContext) return
  const asked = performance.now()
  if (name === "sliderTick") {
    if (asked - lastDrag < 35) return
    lastDrag = asked
  }
  context ??= new AudioContext()
  const ctx = context

  const start = () => {
    // A cue held back by the autoplay policy is stale by the time the page is unlocked.
    if (performance.now() - asked > 250) return
    let buffer = buffers.get(name)
    if (!buffer) {
      const data = renderCue(name, ctx.sampleRate)
      buffer = ctx.createBuffer(1, data.length, ctx.sampleRate)
      buffer.getChannelData(0).set(data)
      buffers.set(name, buffer)
    }
    const source = ctx.createBufferSource()
    source.buffer = buffer
    const semitones = STEPS[Math.max(0, Math.min(Math.trunc(index) || 0, STEPS.length - 1))]
    // A hair of pitch drift keeps a repeated press from sounding like a machine.
    source.playbackRate.value = 2 ** (semitones / 12) * (1 + (Math.random() - 0.5) * 0.024)
    source.connect(ctx.destination)
    source.start()
  }

  if (ctx.state === "running") start()
  else void ctx.resume().then(start, () => {})
}

export const soundNames = Object.keys(SCORE) as SoundName[]
