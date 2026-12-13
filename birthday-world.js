import * as T from 'three'
import { part, group, box } from './actors'
import { glow } from './forest'
const v = (...args) => new T.Vector3(...args)
const gold = new T.MeshBasicMaterial({ color: '#ffdf86' }),
  pink = new T.MeshBasicMaterial({ color: '#ff87ac' })
const cyl = new T.CylinderGeometry(1, 1, 1, 32)
const route = [
  [-1, -4],
  [1.1, -8],
  [-1, -12],
  [0.54, -14.4],
  [0.83, -16.4],
  [0.44, -18.4],
  [-1, -20.5],
  [-0.7, -24.6],
]
export function waypoint(stage, paws) {
  return route[stage < 3 ? stage : stage === 3 ? 3 + paws : 7]
}
function print(parent) {
  const p = group(parent)
  box(p, '#fbe9c9', 0, 0, 0, 0.86, 1, 0.042)
  box(p, '#e7cfae', 0, 0.065, 0.023, 0.76, 0.76, 0.004)
  box(p, gold, 0, -0.396, 0.025, 0.24, 0.016, 0.01)
  return p
}
function garland(parent, z) {
  const g = group(parent, 0, 0, z)
  const points = []
  for (let k = 0; k < 17; k++) {
    const x = (k - 8) * 0.49,
      y = 3.15 + 0.071 * x * x
    points.push(v(x, y, 0))
    part(g, k % 3 ? gold : pink, x, y - 0.073, 0, 0.061, 0.083, 0.061)
    glow(g, x, y - 0.073, 0, 0.78, k % 3 ? '#ffbd59' : '#ff79a9')
  }
  part(
    g,
    '#865329',
    0,
    0,
    0,
    1,
    1,
    1,
    new T.TubeGeometry(new T.CatmullRomCurve3(points), 32, 0.015, 5),
  )
  return g
}
function confetti(root, z) {
  const count = 190,
    mesh = new T.InstancedMesh(
      new T.PlaneGeometry(0.046, 0.105),
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
      count,
    )
  const dummy = new T.Object3D()
  for (let i = 0; i < count; i++)
    mesh.setColorAt(
      i,
      new T.Color(['#ff9fbd', '#fff493', '#ff794a', '#aaffe7'][i % 4]),
    )
  mesh.frustumCulled = false
  root.add(mesh)
  return (t) => {
    for (let i = 0; i < count; i++) {
      dummy.position.set(
        ((i * 3.437) % 9) - 4.5 + Math.sin(i + t) * 0.54,
        6 - ((i * 0.741 + t * (1 + (i % 5) * 0.22)) % 6),
        z - 3 + ((i * 2.893) % 5),
      )
      dummy.rotation.set(i + t * 3, t * 4 + i, i + t)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
    }
    mesh.instanceMatrix.needsUpdate = true
  }
}
function cake(parent) {
  part(parent, '#9a5130', 0, 0.38, 0, 0.22, 0.76, 0.22, cyl)
  part(parent, '#ffc472', 0, 0.76, 0, 0.85, 0.09, 0.85, cyl)
  for (let i = 0; i < 2; i++) {
    const r = 0.64 - 0.2 * i,
      y = 0.98 + i * 0.33
    part(parent, i ? '#ffe9d0' : '#fc8b9e', 0, y, 0, r, 0.34, r, cyl)
    for (let j = 0; j < 16; j++)
      part(
        parent,
        i ? '#ff8392' : '#ffe8da',
        r * Math.sin((j * Math.PI) / 8),
        y + 0.15,
        r * Math.cos((j * Math.PI) / 8),
        0.084,
        0.074,
        0.084,
      )
  }
  for (const x of [-0.26, -0.09, 0.09, 0.26]) {
    part(parent, '#e86a92', x, 1.65, 0, 0.033, 0.33, 0.033, cyl)
    part(parent, gold, x, 1.88, 0, 0.039, 0.083, 0.039)
    glow(parent, x, 1.9, 0, 0.64)
  }
}
export function birthdayWorld(root, finale) {
  const fill = new T.PointLight('#ffa483', 9, 8)
  root.add(fill)
  if (finale) {
    const photos = [0, 1, 2].map((i) => print(root)),
      rain = confetti(root, -6)
    garland(root, -9)
    const gates = [-1, 1].map((side) => {
      const door = group(root, 0, 0, -3.43)
      for (let r = 0; r < 9; r++) {
        const x = side * (r * 0.48 + 0.24)
        box(door, r % 2 ? '#532741' : '#642d47', x, 1.99, 0, 0.49, 4.6, 0.13)
        for (let k = 0; k < 4; k++) {
          const y = 0.33 + k * 1.06 + 0.28 * Math.sin(r + k)
          part(
            door,
            k % 2 ? '#9d3a61' : '#d1627f',
            x,
            y,
            0.05,
            0.35,
            0.53,
            0.22,
            new T.IcosahedronGeometry(1, 0),
          )
          part(door, gold, x, y, 0.27, 0.052, 0.052, 0.04)
        }
      }
      box(door, gold, side * 0.052, 2, 0.25, 0.041, 4.6, 0.04)
      return door
    })
    const cakeStand = group(root, 0, 0, -7.6)
    cake(cakeStand)
    cakeStand.scale.setScalar(0.78)
    fill.position.set(-1, 2.2, -4)
    return (t, game, cam) => {
      gates.forEach((g, i) => {
        g.visible = t < 3
        g.position.x = (i ? 1 : -1) * 5 * T.MathUtils.smoothstep(t, 0, 2.7)
      })
      rain(t)
      photos.forEach((p, i) => {
        const angle = t * 0.42 + (Math.PI * 2 * i) / 3
        p.position.set(
          (i - 1) * 1.96 + 0.16 * Math.sin(angle),
          (i === 1 ? 2.52 : 1.58) + 0.22 * Math.sin(t + i),
          -6.54 + 0.54 * Math.cos(angle),
        )
        p.lookAt(cam.position)
        p.rotateZ(Math.sin(angle) * 0.18)
        p.scale.setScalar(0.68 * Math.min(1, t * 0.55))
      })
    }
  }
  const sites = route.map(([x, z]) => group(root, x, 0, z))
  const garden = sites[0],
    tree = sites[1],
    player = sites[2],
    present = sites[6]
  const photos = [0, 1, 2].map((i) => {
    const p = print(garden)
    p.position.x = (i - 1) * 0.72
    p.rotation.z = (1 - i) * 0.21
    p.scale.setScalar(0.78)
    return p
  })
  const stem = group(tree, 1.38, 0, 0)
  part(stem, '#763e32', 0, 1.26, 0, 0.235, 2.56, 0.235, cyl)
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.72,
      y = 2.93 - Math.abs(i) * 0.21
    part(stem, '#81432c', x * 0.52, 2, 0, 0.099, 1.86, 0.099, cyl).rotation.z =
      -i * 0.53
    part(
      stem,
      i % 2 ? '#f07e94' : '#cd4b77',
      x,
      y,
      0,
      0.97,
      0.81,
      0.88,
      new T.IcosahedronGeometry(1, 1),
    )
    const o = group(stem, x, y - 1.1, 0.5)
    box(o, '#d59d54', 0, 0.56, 0, 0.016, 1.1, 0.016)
    box(o, '#fff1cb', 0, 0, 0, 0.48, 0.32, 0.06)
    part(o, pink, 0, 0, 0.042, 0.067, 0.067, 0.01)
  }
  box(player, '#903c4c', 0, 0.56, 0, 1.25, 0.89, 0.83)
  box(player, '#ffb354', 0, 0.98, 0, 1.36, 0.09, 0.89)
  part(player, '#282135', 0, 1.05, 0, 0.46, 0.05, 0.46, cyl)
  part(player, pink, 0, 1.09, 0, 0.14, 0.02, 0.14, cyl)
  part(player, '#c28233', 0.28, 1.39, -0.23, 0.04, 0.69, 0.04, cyl)
  part(
    player,
    '#df9635',
    0.28,
    1.82,
    -0.07,
    1,
    1,
    1,
    new T.CylinderGeometry(0.49, 0.067, 0.65, 12, 1, true),
  ).rotation.x = 1.05
  part(
    player,
    '#ffcf68',
    0.28,
    1.98,
    0.22,
    1,
    1,
    1,
    new T.TorusGeometry(0.49, 0.034, 8, 32),
  ).rotation.x = -0.51
  for (const s of sites.slice(3, 6)) {
    part(s, gold, 0, 0.05, 0.1, 0.22, 0.027, 0.18)
    for (let j = 0; j < 4; j++)
      part(
        s,
        gold,
        (j - 1.5) * 0.155,
        0.05,
        -0.13 + Math.abs(j - 1.5) * 0.076,
        0.061,
        0.023,
        0.086,
      )
    glow(s, 0, 0.16, 0, 1.3)
  }
  box(present, '#e83b6c', 0, 0.43, 0, 1, 0.86, 1)
  box(present, '#ff81ac', 0, 0.9, 0, 1.09, 0.16, 1.09)
  box(present, gold, 0, 0.51, 0, 0.146, 1.02, 1.11)
  for (const i of [-1, 1])
    part(
      present,
      gold,
      i * 0.18,
      1.12,
      0,
      1,
      1,
      1,
      new T.TorusGeometry(0.17, 0.046, 8, 24),
    ).scale.y = 0.65
  cake(sites[7])
  const strings = [-6, -10, -14, -18, -22, -26].map((z) => garland(root, z))
  const petals = confetti(sites[7], 0)
  const beacon = group(root)
  part(beacon, gold, 0, 0, 0, 1, 1, 1, new T.OctahedronGeometry(0.16))
  glow(beacon, 0, 0, 0, 1.9)
  return (t, game) => {
    const idx =
      game.stage === 3 ? 3 + game.paws : game.stage === 4 ? 7 : game.stage
    sites.forEach(
      (s, i) =>
        (s.visible =
          i <= idx || (i >= 3 && i <= 5 && idx <= 5 && game.stage === 3)),
    )
    const point = sites[idx].position
    beacon.position.copy(point)
    beacon.position.y =
      (idx >= 3 && idx <= 5 ? 0.61 : 2.34) + 0.105 * Math.sin(3 * t)
    beacon.rotation.y = t * 2
    fill.position.lerp(v(point.x, 2.38, point.z + 1), 0.08)
    fill.color.setRGB(1, 0.47 - 0.048 * game.stage, 0.19 + 0.09 * game.stage)
    strings.forEach((g, i) => (g.visible = i <= game.stage + 1))
    photos.forEach(
      (p, i) => (p.position.y = 1.22 + 0.13 * Math.sin(t * 1.4 + i)),
    )
    if (game.stage === 4) petals(t)
  }
}
