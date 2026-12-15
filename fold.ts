// Project a curving sheet as narrow textured strips. The bend travels from
// the outer edge to the sewn spine, where the page stays anchored.
export const clamp = (v: number) => Math.max(0, Math.min(1, v))
export function ease(v: number) {
  const x = clamp(v)
  return x * x * (3 - 2 * x)
}
export function paper(
  g: CanvasRenderingContext2D,
  source: HTMLCanvasElement,
  angle: number,
  bend: number,
  left: boolean,
) {
  const n = 68,
    width = 385,
    h = 498
  let x = 0,
    z = 0
  for (let k = 0; k < n; k++) {
    const a = angle + bend * Math.cos((Math.PI * k) / n)
    const x0 = x,
      z0 = z
    x += (width / n) * Math.cos(a)
    z += (width / n) * Math.sin(a)
    const s0 = 1500 / (1500 - z0),
      s = 1500 / (1500 - z)
    const x1 = x0 * s0,
      x2 = x * s,
      top = (-h * s0) / 2
    if (Math.abs(x2 - x1) < 0.01) continue
    g.save()
    g.transform(
      (x2 - x1) / (width / n),
      ((-h * s) / 2 - top) / (width / n),
      0,
      s0,
      x1,
      top,
    )
    if (left) {
      g.translate(width / n, 0)
      g.scale(-1, 1)
    }
    g.drawImage(
      source,
      ((left ? n - 1 - k : k) * source.width) / n,
      0,
      source.width / n,
      source.height,
      -0.45,
      0,
      width / n + 0.9,
      h,
    )
    g.fillStyle =
      'rgba(27,14,6,' +
      (0.24 * Math.exp(-k / 5) + 0.17 * Math.abs(Math.sin(a))) +
      ')'
    g.fillRect(-0.25, 0, width / n + 0.5, h)
    g.restore()
  }
}
