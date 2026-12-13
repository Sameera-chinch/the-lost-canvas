import * as T from 'three'
import { part, box, group } from './actors'
import { texture, glow, trail } from './forest'

export function decorate(root, index) {
  const objects = [],
    charms = []
  const signs = ['🦋', '❧', '♫', '☾', '🐾', '♥']
  function glyph(text, color) {
    const map = texture((c, n) => {
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '180px "Segoe UI Symbol",serif'
      c.fillStyle = color
      c.shadowBlur = 14
      c.shadowColor = '#ff981b'
      c.fillText(text, n / 2, n / 2)
    }, 256)
    return new T.SpriteMaterial({ map, depthWrite: false, fog: false })
  }
  for (let i = 0; i <= Math.min(5, index); i++) {
    const a = new T.Sprite(glyph(signs[i], '#ffe977'))
    root.add(a)
    charms.push(a)
  }
  const bright = new T.MeshBasicMaterial({ color: '#fff2a8' })
  if (index > 0) {
    const icon = glyph(['', '✧', '♪', '☾', '★', '♥', '✦'][index], '#ffeb9b')
    for (let i = 0; i < 18; i++) {
      const z = 1 - i * 1.55,
        x = (i % 2 ? 1 : -1) * (2.35 + Math.sin(i) * 0.52) + trail(z)
      const o = group(root, x, 2, z)
      if (index === 1) {
        box(o, '#824432', 0, 0, 0, 0.58, 0.12, 0.43)
        box(o, '#fff1ae', 0, 0.02, 0, 0.56, 0.082, 0.445)
        box(o, '#824432', 0, 0.083, 0, 0.58, 0.04, 0.46)
      } else if (index === 3 || index === 6) {
        part(o, bright, 0, 0, 0, 0.15, 0.24, 0.15)
        for (const s of [-1, 1])
          part(o, '#bc6540', 0, s * 0.21, 0, 0.137, 0.05, 0.137)
        glow(o, 0, 0, 0, 1.7)
      } else {
        const sign = new T.Sprite(icon)
        o.add(sign)
        sign.scale.setScalar(0.7)
      }
      objects.push(o)
    }
    if (index === 5 || index === 6) {
      for (let j = 0; j < 4; j++) {
        const z = -9 - 4 * j
        const arch = part(
          root,
          '#5a4824',
          trail(z),
          0,
          z,
          1,
          1,
          1,
          new T.TorusGeometry(3.6, 0.125, 8, 48, Math.PI),
        )
        for (let k = 0; k < 25; k++) {
          const angle = (k * Math.PI) / 24
          const f = part(
            arch,
            ['#ff7886', '#febea9', '#f19e46'][k % 3],
            3.6 * Math.cos(angle),
            3.6 * Math.sin(angle),
            0.11,
            0.24,
            0.23,
            0.19,
            new T.IcosahedronGeometry(1, 1),
          )
          part(f, bright, 0, 0, 0.88, 0.38, 0.38, 0.33)
        }
      }
    }
  }
  return (t, p, solved) => {
    objects.forEach((o, i) => {
      o.position.y = 1.88 + Math.sin(t * 1.4 + i) * 0.36 + (i % 3) * 0.41
      o.rotation.set(
        0.21 * Math.sin(t + i),
        t * 0.54 + i,
        0.24 * Math.sin(t + i),
      )
    })
    charms.forEach((a, i) => {
      a.visible = i < index || solved
      const angle = i * 2.4 + t
      a.scale.setScalar(index === 6 ? 0.42 : 0.26)
      a.position.set(
        p.x + Math.cos(angle) * 0.82,
        p.y + 1.03 + 0.28 * Math.sin(2 * angle),
        p.z + Math.sin(angle) * 0.82,
      )
    })
  }
}
