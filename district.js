import { print, returns } from './restoration'
import * as T from 'three'
import { part, group, box } from './actors'
import { glow, texture } from './forest'
import { files } from './cases'
const V = T.Vector3
const brass = '#c88946',
  ink = '#203543',
  cream = '#fce6b7',
  wood = '#693735'
const lamp = new T.MeshBasicMaterial({ color: '#ffdf96' }),
  ice = new T.MeshBasicMaterial({ color: '#74fff6' })
const disk = new T.CylinderGeometry(1, 1, 1, 24),
  gem = new T.OctahedronGeometry(1)
function clock(parent, x, y, z) {
  const g = group(parent, x, y, z)
  part(g, brass, 0, 0, 0, 1, 1, 1, new T.TorusGeometry(0.71, 0.073, 6, 32))
  part(g, lamp, 0, 0, 0, 0.7, 0.7, 0.06)
  for (let i = 0; i < 12; i++)
    box(
      g,
      ink,
      0.59 * Math.sin((i * Math.PI) / 6),
      0.59 * Math.cos((i * Math.PI) / 6),
      0.063,
      0.036,
      0.11,
      0.025,
    ).rotation.z = (-i * Math.PI) / 6
  box(g, ink, -0.15, -0.086, 0.08, 0.4, 0.05, 0.032).rotation.z = 0.524
  box(g, ink, 0.24, 0, 0.08, 0.53, 0.04, 0.032)
  return g
}
function owl(parent, i) {
  const g = group(parent)
  const coat = [
    '#ad5734',
    '#70402c',
    '#487989',
    '#372f50',
    '#98542e',
    '#8461a1',
    '#226979',
  ][i]
  part(g, coat, 0, 0.95, 0, 0.43, 0.55, 0.37)
  part(g, cream, 0, 0.93, 0.14, 0.36, 0.4, 0.26)
  part(g, coat, 0, 1.43, 0, 0.51, 0.44, 0.41)
  const eyes = []
  for (const s of [-1, 1]) {
    part(
      g,
      coat,
      0.33 * s,
      1.72,
      0,
      0.137,
      0.23,
      0.13,
      new T.ConeGeometry(1, 2, 8),
    ).rotation.z = -s * 0.52
    part(g, cream, s * 0.205, 1.43, 0.305, 0.235, 0.222, 0.115)
    const e = group(g, 0.196 * s, 1.45, 0.4)
    eyes.push(e)
    part(e, ink, 0, 0, 0, 0.117, 0.136, 0.06)
    part(e, lamp, -0.034, 0.038, 0.06, 0.032, 0.032, 0.012)
    part(g, brass, s * 0.15, 0.47, 0.11, 0.12, 0.073, 0.12)
    part(g, coat, s * 0.38, 1, 0, 0.135, 0.34, 0.21).rotation.z = s * 0.29
  }
  part(g, brass, 0, 1.29, 0.426, 0.081, 0.104, 0.078, gem)
  part(g, ink, 0, 1.88, 0, 0.51, 0.046, 0.46, disk)
  part(g, ink, 0, 2.01, 0, 0.32, 0.24, 0.31, disk)
  part(g, brass, 0, 1.946, 0, 0.332, 0.054, 0.32, disk)
  part(parent, wood, 0, 0.21, 0, 0.5, 0.42, 0.5, disk)
  return (t, p) => {
    g.rotation.y = Math.atan2(p.x - parent.position.x, p.z - parent.position.z)
    g.position.y = 0.024 * Math.sin(t * 3)
    eyes.forEach((e) => (e.scale.y = Math.min(1, Math.abs(Math.sin(t)) * 20)))
  }
}
function symbol(parent, char, color) {
  const map = texture((c, n) => {
    c.font = 'bold 158px Georgia'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.shadowBlur = 17
    c.shadowColor = color
    c.fillStyle = color
    c.fillText(char, n / 2, n / 2 + 6)
  }, 256)
  const a = new T.Sprite(
    new T.SpriteMaterial({ map, transparent: true, depthWrite: false }),
  )
  parent.add(a)
  a.scale.setScalar(0.72)
  return a
}
function city(root, i) {
  for (let k = 0; k < 10; k++) {
    const s = k % 2 ? 1 : -1,
      h = 4 + ((k * 5) % 4),
      x = s * 5.28,
      z = 1 - Math.floor(k / 2) * 6.7
    const house = group(root, x, 0, z)
    box(house, k % 3 ? '#484261' : '#694862', 0, h * 0.5, 0, 3, h, 6)
    box(house, brass, 0, h - 0.15, 0, 3.2, 0.23, 6.15)
    part(
      house,
      ink,
      0,
      h + 1.21,
      0,
      2.29,
      2.5,
      4.35,
      new T.ConeGeometry(1, 1, 4),
    ).rotation.y = 0.785
    for (let r = 0; r < 3; r++)
      for (let n = -1; n <= 1; n++)
        box(
          house,
          (n + r + k) % 3 === 0 ? ink : lamp,
          -s * 1.516,
          1 + r * 1.15,
          1.6 * n,
          0.08,
          0.65,
          0.52,
        )
  }
  for (let k = 0; k < 32; k++)
    box(root, k % 2 ? '#8a7279' : '#786370', 0, 0.014, 4 - k, 7.6, 0.035, 0.97)
  if (i === 2)
    for (let n = -2; n <= 2; n++) {
      const b = group(root, n * 1.3, 3.49 + 0.17 * n * n, -11)
      part(
        b,
        brass,
        0,
        0,
        0,
        1,
        1,
        1,
        new T.CylinderGeometry(0.18, 0.37, 0.57, 16),
      )
      part(b, lamp, 0, -0.33, 0, 0.088, 0.088, 0.088)
      box(b, ink, 0, 1.3, 0, 0.042, 2.2, 0.042)
    }
}
export function district(root, index, env, players, style) {
  const f = files[index],
    anchors = f.path.map(([x, z]) => group(root, x, 0, z))
  const [field, voice, ...tail] = anchors,
    relic = tail[3]
  if (index === 2 || index === 3) {
    city(root, index)
    for (let n = 0; n < 30; n++)
      for (const s of [-1, 1]) env.walls.push([s * 4.31, -n, 0.63])
  }
  const witness = index === 5 ? () => {} : owl(voice, index),
    canvases = [],
    restore = returns(root, index, style)
  // An in-world exhibit and a landmark for each investigation.
  box(field, wood, 0, 0.44, 0, 0.74, 0.87, 0.63)
  box(field, brass, 0, 0.92, 0, 0.91, 0.11, 0.78)
  if (!index) {
    part(field, cream, 0, 1, 0, 0.56, 0.06, 0.4, disk)
    for (let j = -2; j <= 2; j++)
      part(
        field,
        j === 0 ? '#a043eb' : '#e6e7ed',
        j * 0.174,
        1.077,
        0.038 * j * j,
        0.083,
        0.033,
        0.09,
      )
    for (let j = 0; j < 5; j++) {
      const g = group(root, j % 2 ? 3 : -3, 0, -j * 4)
      box(g, wood, 0, 1.15, 0, 1.54, 1.96, 0.099)
      box(g, '#cfcbc0', 0, 1.15, 0.056, 1.4, 1.82, 0.05)
      canvases.push(print(g, j))
    }
  } else if (index === 1) {
    for (let j = 0; j < 5; j++)
      box(
        field,
        j % 2 ? brass : ink,
        0,
        1.05 + j * 0.13,
        0,
        0.62,
        0.119,
        0.5,
      ).rotation.y = j * 0.33
  } else if (index === 2) {
    for (const x of [-0.19, 0.19])
      box(field, cream, x, 1.5, 0, 0.066, 0.83, 0.061)
    box(field, brass, 0, 1.08, 0, 0.49, 0.12, 0.14)
  } else if (index === 3) {
    clock(field, 0, 1.74, 0)
  } else if (index === 4) {
    for (let k = 0; k < 3; k++)
      part(
        field,
        k % 2 ? brass : '#b03745',
        0,
        1.06 + k * 0.12,
        0,
        1,
        1,
        1,
        new T.TorusGeometry(0.32, 0.043, 7, 28),
      ).rotation.x = 1.57
    for (const s of [-1, 1]) {
      for (let k = 0; k < 23; k++)
        box(root, '#98704c', s * 3.35, 0.57, -k, 0.14, 1.14, 0.15)
      for (const y of [0.38, 0.86])
        box(root, wood, s * 3.35, y, -11, 0.13, 0.12, 22)
    }
  } else {
    for (const s of [-1, 1])
      for (let k = 0; k < 5; k++) {
        const m = group(root, 3.15 * s, 1.81, -k * 5)
        m.rotation.y = -s * 0.8
        part(m, brass, 0, 0, 0, 0.87, 1.57, 0.09)
        part(
          m,
          new T.MeshStandardMaterial({
            color: '#86b6c8',
            metalness: 0.65,
            roughness: 0.2,
          }),
          0,
          0,
          0.07,
          0.81,
          1.49,
          0.1,
        )
      }
    part(field, ice, 0, 1.5, 0, 0.26, 0.5, 0.28, gem)
  }
  const marker = group(root)
  const dot = part(marker, lamp, 0, 0, 0, 0.109, 0.218, 0.11, gem)
  glow(marker, 0, 0, 0, 1.36)
  const tracks = tail.slice(0, 3).map((g, i) => {
    for (let j = 0; j < 3; j++) {
      const paw = group(g, ((j % 2) - 0.5) * 0.39, 0.08, j * 0.61)
      part(paw, ice, 0, 0, 0, 0.133, 0.026, 0.125)
      for (let n = -1; n < 2; n++)
        part(paw, ice, n * 0.115, 0, -0.159 + 0.034 * n * n, 0.047, 0.023, 0.06)
    }
    glow(g, 0, 0.23, 0, 1.28, '#60fffc')
    return g
  })
  const wall = group(root, 0, 0, -17.48),
    gates = []
  for (const s of [-1, 1]) {
    const panel = group(wall, s * 2.21, 0, 0)
    box(panel, index === 1 ? wood : ink, 0, 1.7, 0, 4.43, 3.4, 0.36)
    for (const y of [0.18, 1.7, 3.23])
      box(panel, brass, 0, y, 0.2, 4.4, 0.079, 0.05)
    for (let j = -2; j < 3; j++)
      box(panel, brass, j * 0.91, 1.7, 0.21, 0.046, 3.04, 0.04)
    gates.push(panel)
  }
  const seal = symbol(wall, '✦', '#ffcc6e')
  seal.position.set(0, 1.7, 0.33)
  const token = group(relic, 0, 0.65, 0)
  part(token, brass, 0, 0, 0, 0.32, 0.32, 0.083)
  part(token, ice, 0, 0, 0.049, 0.24, 0.24, 0.064)
  glow(token, 0, 0, 0, 1.8, '#34ffe8')
  const carry = group(players[1].obj, 0, 0.68, 0.83)
  part(carry, brass, 0, 0, 0, 0.13, 0.13, 0.043)
  glow(carry, 0, 0, 0, 0.55)
  const secret = group(
    root,
    index % 2 ? 2.62 : -2.62,
    0.66,
    [-1.16, -9, -12.4, -6.5, -19.3, -9, -14][index],
  )
  part(secret, brass, 0, 0, 0, 1, 1, 1, new T.TorusGeometry(0.18, 0.025, 8, 20))
  part(secret, lamp, 0, 0, 0, 0.065, 0.14, 0.07, gem)
  glow(secret, 0, 0, 0, 0.83)
  const exit = group(root, 0, 0, -26)
  const rings = Array.from({ length: 3 }, (_, i) =>
    part(
      exit,
      i === 1 ? ice : brass,
      0,
      2.21,
      0,
      1,
      1,
      1,
      new T.TorusGeometry(1.92 + i * 0.17, 0.044, 7, 60),
    ),
  )
  const orb = part(
    exit,
    new T.MeshBasicMaterial({
      color: '#e0e3dd',
      transparent: true,
      opacity: 0.84,
    }),
    0,
    2.21,
    0,
    1.86,
    1.86,
    1,
    new T.SphereGeometry(1, 24, 18),
  )
  const halo = glow(exit, 0, 2.21, 1, 7, '#feaa61')
  const pieces = Array.from({ length: 6 }, (_, i) =>
    symbol(exit, ['✿', '¶', '♫', '◷', '♧', '✎'][i], '#fff1b9'),
  )
  const beam = new T.PointLight('#ffb572', 6, 7)
  beam.position.set(0, 2, -23)
  root.add(beam)
  const stairs = [],
    treads = group(root)
  for (let k = 0; k < 3; k++) {
    const s = {
      x: index % 2 ? -2.36 : 2.36,
      z: -18.95 - k * 1.05,
      h: 0.46 * (k + 1),
      w: 0.86,
      d: 0.53,
    }
    box(treads, wood, s.x, s.h / 2, s.z, s.w * 2, s.h, 1.06)
    box(treads, brass, s.x, s.h, s.z, s.w * 2, 0.043, 1.06)
    stairs.push(s)
  }
  return {
    field,
    voice,
    relic,
    tracks,
    secret,
    exit,
    stairs,
    gates,
    update(t, p, r, who, aim, final, frame) {
      restore(t, r.solved, final, frame)
      treads.visible = !final
      canvases.forEach((m) => (m.opacity = r.solved ? 1 : 0.24))
      witness(t, p)
      const open = (r.tracks || 0) >= 3
      for (let j = 0; j < 2; j++)
        gates[j].position.x +=
          ((j ? 1 : -1) * (open ? 4.6 : 2.21) - gates[j].position.x) * 0.13
      seal.visible = !open
      secret.visible = !r.secret
      secret.rotation.y = t * 1.9
      token.visible = !r.relic
      token.position.y = 0.66 + 0.12 * Math.sin(3 * t)
      token.rotation.y = t
      carry.visible = !!r.relic && !r.puzzle
      tracks.forEach((g, j) => {
        g.visible = !!who && j === (r.tracks || 0)
      })
      marker.visible = !!aim && !final
      if (aim) {
        marker.position.copy(aim.position)
        marker.position.y +=
          0.13 * Math.sin(3 * t) +
          (aim === field || aim === voice
            ? 2.67
            : aim === relic
              ? 1.54
              : aim === exit
                ? 3
                : 0.68)
      }
      dot.rotation.y = t * 3
      rings.forEach((m, j) => {
        m.rotation.y = Math.sin(t * 0.52 + j) * 0.56
        m.rotation.x = Math.sin(t * 0.7 - j) * 0.48
      })
      orb.scale.setScalar(r.solved ? Math.max(0.01, 1.4 - final * 0.8) : 1.86)
      halo.visible = !!r.solved
      pieces.forEach((o, j) => {
        o.visible = index === 6 || j <= index
        const a = t * 0.6 + (j * Math.PI) / 3
        o.position.set(Math.cos(a) * 2.51, 2.25 + Math.sin(a) * 1.8, 1.25)
      })
      beam.intensity = r.solved ? 28 : 5
    },
  }
}
