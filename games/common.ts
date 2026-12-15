export type GameProps = {
  id: number
  n: number
  win: () => void
  mistake: () => void
  note: (hz: number) => void
  help: boolean
}
export function mix<T>(a: T[]) {
  const out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
