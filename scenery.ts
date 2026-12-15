import * as T from 'three'
import { worlds } from './story'

const palettes = [
  ['#344f32', '#78914a', '#d39236', '#fbd35a', '#703d22'],
  ['#623621', '#a3442d', '#d09b52', '#ebc984', '#3b2926'],
  ['#103b3c', '#217761', '#81c8aa', '#fff7bd', '#2d4742'],
  ['#212140', '#474086', '#8f72ab', '#f8cdff', '#28213f'],
  ['#102242', '#2c4779', '#6788ba', '#ffdf85', '#202345'],
]
export function scenery(
  root: T.Group,
  world: number,
  fill: { value: number },
  posts: T.Group[],
) {
  const [dark, leaf, bloom, gold, wood] = palettes[world]
  let seed = 146 * world + 477
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const maps: T.Texture[] = []
  const makeMap = (n: number, draw: (c: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement('canvas')
    canvas.width = n
    canvas.height = n
    draw(canvas.getContext('2d')!)
    const map = new T.CanvasTexture(canvas)
    map.colorSpace = T.SRGBColorSpace
    maps.push(map)
    return map
  }
  const glow = makeMap(64, (c) => {
    const g = c.createRadialGradient(32, 32, 1, 32, 32, 32)
    g.addColorStop(0, '#fff')
    g.addColorStop(0.22, '#ffdd8699')
    g.addColorStop(1, '#ffc34400')
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const shader = (material: T.Material, threshold = 0.12) => {
    material.onBeforeCompile = (s) => {
      s.uniforms.pageFill = fill
      s.fragmentShader =
        'uniform float pageFill;\n' +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          `
 float pencil=dot(outgoingLight,vec3(.24,.64,.12));
 vec3 whitePaper=vec3(1.,.95,.84)*(.14+pencil*.75);
 outgoingLight=mix(whitePaper,outgoingLight,smoothstep(${threshold.toFixed(2)},${(threshold + 0.31).toFixed(2)},pageFill));
 #include <opaque_fragment>`,
        )
    }
    material.customProgramCacheKey = () => String(threshold)
  }
  const grass = makeMap(256, (c) => {
    for (let i = 0; i < 52; i++) {
      const x = rand() * 256,
        y = rand() * 174 + 15
      c.fillStyle = [leaf, dark, gold, leaf, leaf][i % 5]
      c.globalAlpha = i % 5 === 2 ? 0.76 : 1
      c.beginPath()
      c.moveTo(130, 256)
      c.quadraticCurveTo(88 + x * 0.2, y + 28, x, y)
      c.quadraticCurveTo(110 + x * 0.2, y + 44, 146, 256)
      c.fill()
    }
  })
  const flowers = makeMap(256, (c) => {
    for (let i = 0; i < 7; i++) {
      const x = rand() * 186 + 35,
        y = rand() * 140 + 27
      c.strokeStyle = leaf
      c.lineWidth = 5
      c.beginPath()
      c.moveTo(128, 256)
      c.quadraticCurveTo(127, y + 58, x, y)
      c.stroke()
      c.save()
      c.translate(x, y)
      for (let p = 0; p < 6; p++) {
        c.rotate(Math.PI / 3)
        c.fillStyle = i % 2 ? '#fff1ca' : gold
        c.beginPath()
        c.ellipse(0, 10, 5, 11, 0, 0, 7)
        c.fill()
      }
      c.fillStyle = bloom
      c.beginPath()
      c.arc(0, 0, 6, 0, 7)
      c.fill()
      c.restore()
    }
  })
  const leaves = makeMap(256, (c) => {
    for (let i = 0; i < 260; i++) {
      const x = rand() * 256,
        y = rand() * 256
      if (Math.hypot(x - 128, y - 128) > 114) continue
      c.fillStyle = [dark, leaf, dark, bloom][i % 4]
      c.beginPath()
      c.ellipse(x, y, 7, 19, rand() * 3, 0, 7)
      c.fill()
    }
  })
  function scatter(map: T.Texture, n: number, canopy = false) {
    const m = new T.MeshBasicMaterial({
      map,
      alphaTest: 0.43,
      side: T.DoubleSide,
    })
    shader(m)
    const mesh = new T.InstancedMesh(new T.PlaneGeometry(1, 1), m, n)
    const stamp = new T.Object3D()
    for (let i = 0; i < n; i++) {
      const a = rand() * 6.28,
        r = canopy ? 8 + rand() * 6 : rand() * 11,
        x = Math.cos(a) * r,
        z = Math.sin(a) * r
      const size = canopy ? 1.5 + rand() * 3 : 0.18 + rand() * 0.7
      stamp.position.set(x, canopy ? 3.9 + rand() * 2.5 : size * 0.43, z)
      stamp.rotation.set(
        canopy ? rand() * 1.8 : 0,
        rand() * Math.PI,
        canopy ? rand() * 6 : 0.26 * rand() - 0.13,
      )
      stamp.scale.setScalar(
        !canopy && Math.abs(x - 0.5 * Math.sin(z * 0.74)) < 1.2 ? 0.035 : size,
      )
      stamp.updateMatrix()
      mesh.setMatrixAt(i, stamp.matrix)
    }
    root.add(mesh)
    return mesh
  }
  const blades = scatter(grass, 870),
    tufts = scatter(flowers, 320),
    crowns = scatter(leaves, 160, true)
  const atlas = new T.TextureLoader().load('/atlas.webp')
  atlas.colorSpace = T.SRGBColorSpace
  atlas.wrapS = T.MirroredRepeatWrapping
  atlas.repeat.set(3, 1)
  maps.push(atlas)
  const wall = new T.MeshBasicMaterial({
    map: atlas,
    side: T.DoubleSide,
    fog: false,
    color: '#c5c5ce',
  })
  shader(wall, 0.52)
  const horizon = new T.Mesh(
    new T.CylinderGeometry(21, 21, 22, 60, 1, true),
    wall,
  )
  horizon.position.y = 4
  horizon.rotation.y = world * 1.5
  root.add(horizon)
  const lights: T.Sprite[] = []
  const lamp = (
    p: T.Object3D,
    x: number,
    y: number,
    z: number,
    size: number,
  ) => {
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: glow,
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    )
    s.position.set(x, y, z)
    s.scale.setScalar(size)
    p.add(s)
    lights.push(s)
  }
  const wire = new T.MeshBasicMaterial({ color: wood })
  shader(wire)
  const pennant = new T.Shape()
  pennant.moveTo(-0.16, 0)
  pennant.lineTo(0, -0.4)
  pennant.lineTo(0.16, 0)
  const flagGeometry = new T.ShapeGeometry(pennant)
  const cloth = [gold, leaf, '#bc6845'].map((color) => {
    const m = new T.MeshBasicMaterial({ color, side: T.DoubleSide })
    shader(m)
    return m
  })
  posts.forEach((post, i) => {
    const char = worlds[world].symbols.split(' ')[i]
    const shield = makeMap(256, (c) => {
      c.fillStyle = dark
      c.beginPath()
      c.arc(128, 128, 118, 0, 7)
      c.fill()
      c.lineWidth = 7
      c.strokeStyle = gold
      c.stroke()
      c.fillStyle = '#fff3c5'
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '132px Georgia'
      c.fillText(char, 128, 131)
    })
    const m = new T.SpriteMaterial({ map: shield, alphaTest: 0.1 })
    shader(m)
    const sign = new T.Sprite(m)
    sign.position.set(0, 1.02, 0.24)
    sign.scale.setScalar(0.93)
    post.add(sign)
    lamp(post, 0, 2, 0.23, 1.86)
    if (!i) return
    const a = posts[i - 1].position.clone(),
      b = post.position.clone()
    a.y = b.y = 2.76
    const c = a.clone().lerp(b, 0.5)
    c.y = 1.74
    const arch = new T.QuadraticBezierCurve3(a, c, b)
    root.add(new T.Mesh(new T.TubeGeometry(arch, 16, 0.014, 4), wire))
    for (let j = 1; j <= 7; j++) {
      const p = arch.getPoint(j / 8)
      if (world === 0 || world === 1) {
        const flag = new T.Mesh(flagGeometry, cloth[j % 3])
        flag.position.copy(p)
        flag.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x)
        root.add(flag)
      } else lamp(root, p.x, p.y, p.z, 0.34)
    }
  })
  // Tall book spines, brass chimes, violet reeds or a ring of stars at the forest edge.
  const geometry = [
    () => new T.DodecahedronGeometry(0.32),
    () => new T.BoxGeometry(1, 1, 1),
    () => new T.CylinderGeometry(0.08, 0.08, 1, 12),
    () => new T.OctahedronGeometry(0.3),
    () => new T.OctahedronGeometry(0.16),
  ][world]()
  const material = new T.MeshStandardMaterial({ roughness: 0.72 })
  shader(material, 0.24)
  const fringe = new T.InstancedMesh(geometry, material, 140),
    o = new T.Object3D()
  for (let i = 0; i < 140; i++) {
    const a = (i * Math.PI) / 70,
      h = 1 + rand() * 3
    o.position.set(
      Math.sin(a) * 9.6,
      [0.38, h / 2, 4, 0.5, 1 + rand() * 4][world],
      Math.cos(a) * 9.6,
    )
    o.scale.set(
      ...([
        [1.7, 1, 1],
        [0.4, h, 0.8],
        [1, h, 1],
        [1, h, 1],
        [1, 1.8, 1],
      ][world] as [number, number, number]),
    )
    o.rotation.y = a
    o.rotation.z = 0.28 * Math.sin(i * 2)
    o.updateMatrix()
    fringe.setMatrixAt(i, o.matrix)
    fringe.setColorAt(i, new T.Color([leaf, bloom, gold, dark][i % 4]))
  }
  root.add(fringe)
  return {
    update(t: number, slow: boolean) {
      lights.forEach(
        (s, i) =>
          (s.material.opacity =
            (0.79 + 0.17 * Math.sin(t * 4 + i)) * (0.19 + fill.value * 0.8)),
      )
      if (slow) {
        blades.count = 300
        tufts.count = 130
        crowns.count = 75
      }
    },
    dispose() {
      maps.forEach((t) => t.dispose())
      root.traverse((o) => {
        if (o instanceof T.Sprite) o.material.dispose()
      })
    },
  }
}
