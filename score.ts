let ctx: AudioContext | undefined
function engine() {
  if (!window.AudioContext || document.hidden) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}
export function tone(hz: number, volume: number, length = 0.25, delay = 0) {
  if (!volume) return
  const a = engine()
  if (!a) return
  const t = a.currentTime + delay
  for (const [ratio, power] of [
    [1, 0.11],
    [2, 0.023],
    [3.01, 0.009],
  ]) {
    const wave = a.createOscillator(),
      gain = a.createGain()
    wave.frequency.value = hz * ratio
    gain.gain.setValueAtTime(0.00001, t)
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.00002, power * volume),
      t + 0.012,
    )
    gain.gain.exponentialRampToValueAtTime(
      0.00001,
      t + length / Math.sqrt(ratio),
    )
    wave.connect(gain).connect(a.destination)
    wave.start(t)
    wave.stop(t + length)
  }
}
export function rustle(volume: number, pencil = false) {
  if (!volume) return
  const a = engine()
  if (!a) return
  const n = Math.floor(a.sampleRate * (pencil ? 0.68 : 0.42)),
    buf = a.createBuffer(1, n, a.sampleRate),
    data = buf.getChannelData(0)
  for (let i = 0; i < n; i++) {
    const p = i / n
    data[i] =
      (Math.random() - 0.5) *
      Math.sin(Math.PI * p) *
      (pencil ? 0.35 + 0.35 * Math.sin(p * 41) : 1)
  }
  const noise = a.createBufferSource(),
    filter = a.createBiquadFilter(),
    gain = a.createGain()
  noise.buffer = buf
  filter.type = 'bandpass'
  filter.frequency.setValueAtTime(pencil ? 5400 : 1100, a.currentTime)
  filter.frequency.exponentialRampToValueAtTime(
    pencil ? 2700 : 6500,
    a.currentTime + 0.33,
  )
  gain.gain.value = volume * 0.19
  noise.connect(filter).connect(gain).connect(a.destination)
  noise.start()
}
export function bark(volume: number) {
  if (!volume) return
  const a = engine()
  if (!a) return
  const t = a.currentTime,
    o = a.createOscillator(),
    g = a.createGain()
  o.type = 'triangle'
  o.frequency.setValueAtTime(390, t)
  o.frequency.exponentialRampToValueAtTime(680, t + 0.055)
  o.frequency.exponentialRampToValueAtTime(206, t + 0.18)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(volume * 0.095, t + 0.035)
  g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18)
  o.connect(g).connect(a.destination)
  o.start()
  o.stop(t + 0.19)
}
const scores = [
  [0, 7, 14, 16, 12, 7, 4, 9, 12, 16, 19, 14, 9, 7, 4, 2],
  [0, 3, 7, 10, 14, 15, 12, 7, 5, 8, 12, 15, 17, 12, 10, 7],
  [4, 7, 9, 16, 14, 12, 7, 4, 2, 7, 12, 19, 16, 14, 12, 7],
  [0, 7, 12, 15, 17, 15, 10, 7, 3, 7, 14, 15, 12, 10, 8, 7],
  [0, 12, 7, 16, 9, 19, 14, 21, 16, 12, 7, 14, 12, 9, 4, 7],
  [12, 14, 16, 19, 21, 19, 16, 12, 9, 12, 16, 14, 12, 7, 4, 7],
]
export function score(index: number, volume: number) {
  const sequence = scores[index],
    root = [220, 196, 246.94, 207.65, 261.63, 293.66][index]
  let tick = 0
  function play() {
    if (document.hidden) return
    const pitch = (n: number) => root * 2 ** (n / 12)
    if (tick % 4 === 0)
      tone(pitch([-12, -15, -17, -19][tick / 4]), volume * 0.55, 3.6)
    tone(pitch(sequence[tick]), volume * 0.65, 2)
    if (index === 5) tone(pitch(sequence[tick] + 12), volume * 0.26, 1.45, 0.06)
    tick = (tick + 1) % sequence.length
  }
  play()
  const timer = setInterval(play, [670, 780, 465, 900, 595, 395][index])
  return () => clearInterval(timer)
}
