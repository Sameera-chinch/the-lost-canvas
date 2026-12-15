import React, { useEffect, useRef } from 'react'
import { paper, ease } from './fold'
export function Turn() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!,
      g = c.getContext('2d')!
    const face = document.createElement('canvas')
    face.width = 770
    face.height = 996
    const fg = face.getContext('2d')!,
      gradient = fg.createLinearGradient(0, 0, 770, 0)
    gradient.addColorStop(0, '#cbb592')
    gradient.addColorStop(0.4, '#f5e7cc')
    gradient.addColorStop(1, '#fff5e3')
    fg.fillStyle = gradient
    fg.fillRect(0, 0, 770, 996)
    fg.strokeStyle = '#b59355'
    fg.lineWidth = 2
    fg.strokeRect(25, 25, 720, 946)
    fg.fillStyle = '#b88846'
    fg.textAlign = 'center'
    fg.font = '64px Georgia'
    fg.fillText('✦', 385, 498)
    let frame = 0
    const start = performance.now()
    function draw(now: number) {
      const t = ease((now - start) / 560)
      g.clearRect(0, 0, 770, 996)
      if (t >= 1) return
      g.save()
      g.translate(0, 498)
      g.scale(2, 2)
      paper(g, face, t * Math.PI * 0.82, Math.sin(t * Math.PI) * 0.59, false)
      g.restore()
      frame = requestAnimationFrame(draw)
    }
    draw(start)
    return () => cancelAnimationFrame(frame)
  }, [])
  return (
    <canvas
      ref={ref}
      className="turn"
      width="770"
      height="996"
      aria-hidden="true"
    />
  )
}
export function Trail({ calm }: { calm: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (calm || !matchMedia('(pointer:fine)').matches) return
    let last = 0
    function paint(e: PointerEvent) {
      if (e.timeStamp - last < 30 || !ref.current) return
      last = e.timeStamp
      const dot = document.createElement('i')
      dot.style.left = e.clientX + 'px'
      dot.style.top = e.clientY + 'px'
      if ((e.target as Element).closest('button')) dot.style.scale = '1.7'
      ref.current.append(dot)
      dot.animate(
        [
          { opacity: 0.8 },
          { opacity: 0, transform: 'translateY(8px) scale(.2)' },
        ],
        { duration: 360 },
      ).onfinish = () => dot.remove()
    }
    window.addEventListener('pointermove', paint)
    return () => window.removeEventListener('pointermove', paint)
  }, [calm])
  return <div className="cursor" ref={ref} />
}
