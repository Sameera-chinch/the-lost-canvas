import { useEffect, useRef, useState } from 'react'
import { worlds, copy } from './story'

import { clamp, ease, paper } from './fold'
function sheet(title: string, image: HTMLImageElement, id: number) {
  const c = document.createElement('canvas')
  c.width = 770
  c.height = 996
  const g = c.getContext('2d')!,
    cover = id === -1
  g.fillStyle = cover ? '#123732' : '#f8eed9'
  g.fillRect(0, 0, 770, 996)
  g.strokeStyle = cover ? '#f1ca78' : '#b68a44'
  for (const inset of [30, 40])
    g.strokeRect(inset, inset, 770 - 2 * inset, 996 - 2 * inset)
  g.textAlign = 'center'
  g.fillStyle = cover ? '#ffdc8b' : '#16342b'
  g.font = '26px Inter'
  g.fillText(
    cover ? 'T H E   L O S T   C A N V A S' : 'P A G E    0' + (id + 1),
    385,
    130,
  )
  if (!cover && image.naturalWidth) {
    const size = image.naturalHeight * 0.5
    const sx = (image.naturalWidth - size) * [0, 0.04, 0.49, 1, 1][id]
    const sy = size * [1, 0, 0.27, 0.72, 0][id]
    g.save()
    g.beginPath()
    g.ellipse(385, 436, 265, 242, 0, 0, 2 * Math.PI)
    g.clip()
    g.drawImage(image, sx, sy, size, size, 120, 194, 530, 484)
    g.restore()
  } else {
    for (let i = 0; i < 16; i++) {
      g.save()
      g.translate(385, 410)
      g.rotate((i * Math.PI) / 8)
      g.beginPath()
      g.ellipse(0, -100, 49, 120, 0, 0, Math.PI * 2)
      g.stroke()
      g.restore()
    }
    g.font = '96px Georgia'
    g.fillText('✦', 385, 446)
  }
  g.font = '600 68px "Cormorant Garamond"'
  g.fillText(title, 385, 803, 680)
  g.font = '500 36px Caveat'
  g.fillText(cover ? 'For you, always' : worlds[id].line, 385, 882, 650)
  return c
}
export function Folio({
  name,
  calm,
  children,
  note,
}: {
  name: string
  calm: boolean
  children: React.ReactNode
  note: (hz: number) => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [done, end] = useState(calm)
  useEffect(() => {
    if (done) return
    const el = ref.current!,
      g = el.getContext('2d')!
    let frame = 0,
      disposed = false,
      last = -1,
      time = 0,
      previous = 0
    const atlas = new Image()
    atlas.src = '/atlas.webp'
    async function run() {
      await Promise.all([atlas.decode().catch(() => {}), document.fonts.ready])
      if (disposed) return
      const pages = worlds.map((w, i) => sheet(w.name, atlas, i))
      const cover = sheet(name, atlas, -1)
      const jacket = sheet('', atlas, -1)
      const jacketContext = jacket.getContext('2d')!
      function draw(now: number) {
        if (previous && !document.hidden)
          time += Math.min(80, now - previous) / 1000
        previous = now
        if (time >= 8) {
          end(true)
          return
        }
        frame = requestAnimationFrame(draw)
        if (document.hidden) return
        const step = clamp((time - 0.85) / 3.9) * 5
        const index = Math.min(4, Math.floor(step)),
          p = ease(step - index)
        if (index !== last) {
          note([392, 494, 587, 740, 880][index])
          last = index
        }
        const close = ease((time - 4.75) / 0.8),
          reopen = ease((time - 6.65) / 1.15)
        const zoom = 1.7 - 0.74 * ease(time / 1.6) + 0.28 * close + 1.6 * reopen
        g.clearRect(0, 0, 1200, 820)
        g.save()
        g.translate(600 - 182 * (close - reopen), 410)
        g.rotate(-0.15 * (1 - ease(time / 2)) + 0.045 * Math.sin(time))
        g.scale(zoom, zoom * (0.72 + 0.28 * ease(time / 2)))
        g.shadowBlur = 26
        g.shadowColor = '#0008'
        g.fillStyle = '#392010'
        g.fillRect(-397 * (1 - close), -254, 397 * (2 - close), 525)
        g.shadowBlur = 0
        g.fillStyle = '#d6b986'
        g.fillRect(-389 * (1 - close), -251, 389 * (2 - close), 514)
        if (close < 1) paper(g, pages[Math.max(0, index - 1)], Math.PI, 0, true)
        paper(g, pages[Math.min(index + 1, 4)], 0, 0, false)
        if (time < 4.75)
          paper(
            g,
            pages[index],
            p * Math.PI,
            Math.sin(p * Math.PI) * 0.58,
            p > 0.5,
          )
        if (time >= 4.75) {
          const n = 770 * ease((time - 5.35) / 0.97)
          if (n > 0)
            jacketContext.drawImage(cover, 0, 700, n, 144, 0, 700, n, 144)
          paper(
            g,
            jacket,
            (1 - close + reopen) * Math.PI,
            0,
            close - reopen < 0.5,
          )
        }
        g.restore()
      }
      frame = requestAnimationFrame(draw)
    }
    run()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
    }
  }, [done, name])
  if (done) return <>{children}</>
  return (
    <div className="cinema">
      <small>Five worlds · One sketchbook</small>
      <canvas
        ref={ref}
        width={1200}
        height={820}
        aria-label={'The restored sketchbook closes and reveals ' + name}
      />
      <p>{copy.reveal}</p>
      <button onClick={() => end(true)}>Skip animation →</button>
    </div>
  )
}
