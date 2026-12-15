import { useEffect, useRef } from 'react'
import { actor } from './actors'
import * as T from 'three'
import { initial } from './story'
export default function Pip({
  style,
  calm,
  fallback,
}: {
  style: typeof initial
  calm: boolean
  fallback: () => void
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
    if (!gl) {
      fallback()
      return
    }
    const renderer = new T.WebGLRenderer({ canvas, context: gl, alpha: true })
    renderer.setSize(144, 144, false)
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(33, 1, 0.1, 20)
    camera.position.set(1.8, 1.3, 2.6)
    camera.lookAt(0, 0.68, 0)
    const pup = actor(scene, true, style)
    pup.rotation.y = 1.5
    const sun = new T.DirectionalLight('#ffdfa4', 3)
    sun.position.set(4, 5, 1)
    scene.add(new T.HemisphereLight('#fff8da', '#fff2ee', 1.8), sun)
    let frame = 0,
      last = -1000
    function render(t: number) {
      if (!calm) frame = requestAnimationFrame(render)
      if (document.hidden || t - last < 54) return
      last = t
      pup.userData.animate(t * 0.001, t * 0.009, 0.5, '', 0)
      renderer.render(scene, camera)
    }
    render(0)
    return () => {
      cancelAnimationFrame(frame)
      pup.traverse((o) => {
        if (o instanceof T.Mesh) o.material.dispose()
      })
      renderer.dispose()
    }
  }, [style, calm])
  return <canvas ref={ref} aria-hidden="true" />
}
