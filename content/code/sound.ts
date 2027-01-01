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
