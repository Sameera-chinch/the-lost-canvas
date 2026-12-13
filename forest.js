import * as T from 'three'
import { part, box, group } from './actors'
const V = T.Vector3
export function texture(draw, n = 512) {
  const c = document.createElement('canvas')
  c.width = c.height = n
  draw(c.getContext('2d'), n)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  return map
}
const lightMap = texture((c, n) => {
  let g = c.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2)
  ;['#fff', '#ffffff66', '#ffffff18', '#ffffff00'].forEach((color, i) =>
    g.addColorStop([0, 0.12, 0.45, 1][i], color),
  )
  c.fillStyle = g
  c.fillRect(0, 0, n, n)
}, 128)
export function glow(parent, x, y, z, r, color = '#ffb137') {
  const a = new T.Sprite(
    new T.SpriteMaterial({
      map: lightMap,
      color,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  )
  a.position.set(x, y, z)
  a.scale.setScalar(r)
  parent.add(a)
  return a
}
export const trail = (z) => Math.sin(z * 0.29) * 1.75
export function forest(root, index) {
  let seed = 832 + index * 13
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const colors = [
    '#ffbc58',
    '#d69778',
    '#ca8bed',
    '#79cfd3',
    '#f9a077',
    '#ff998e',
    '#fa94cc',
  ]
  const tint = colors[index],
    night = index === 6 || index === 3
  const walls = [],
    batches = [],
    dummy = new T.Object3D()
  function batch(geo, mat = {}) {
    const arr = []
    batches.push(() => {
      if (!arr.length) return
      const m = new T.InstancedMesh(
        geo,
        new T.MeshStandardMaterial(mat),
        arr.length,
      )
      arr.forEach(([matrix, col], i) => {
        m.setMatrixAt(i, matrix)
        m.setColorAt(i, col)
      })
      m.receiveShadow = true
      root.add(m)
    })
    return (c, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) => {
      dummy.position.set(x, y, z)
      dummy.scale.set(w, h, d)
      dummy.rotation.set(rx, ry, rz)
      dummy.updateMatrix()
      arr.push([dummy.matrix.clone(), new T.Color(c)])
    }
  }
  const bark = texture((c, n) => {
    c.fillStyle = '#ddd'
    c.fillRect(0, 0, n, n)
    for (let i = 0; i < 1200; i++) {
      c.strokeStyle = rand() < 0.5 ? '#31160a33' : '#fff2dc33'
      c.lineWidth = rand() * 7
      c.beginPath()
      const x = rand() * n,
        y = rand() * n
      c.moveTo(x, y)
      c.quadraticCurveTo(x + rand() * 18, y - 60, x, y - 170)
      c.stroke()
    }
  })
  const trunk = batch(new T.CylinderGeometry(0.64, 1, 1, 11), { map: bark }),
    clump = batch(new T.DodecahedronGeometry(1, 0)),
    brick = batch(new T.BoxGeometry())
  const blade = new T.BufferGeometry()
  blade.setAttribute(
    'position',
    new T.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.38, 1, 0.32], 3),
  )
  blade.computeVertexNormals()
  const grass = batch(blade, { side: T.DoubleSide })
  const sky = new T.Mesh(
    new T.SphereGeometry(95, 48, 32),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        tone: { value: new T.Color(tint) },
        night: { value: +night },
      },
      vertexShader:
        'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform vec3 tone;uniform float night;
 void main(){vec3 p=normalize(v);float r=distance(p,normalize(vec3(.015,.098,-1.)));
 vec3 bg=mix(tone,vec3(.029,.108,.154),smoothstep(-.15,.48,p.y));
 gl_FragColor=vec4(bg*(1.-night*.91)+night*vec3(.7,.91,1.)*(1.-smoothstep(.05,.052,r))+(1.-night)*(tone*1.6*exp(-r*4.)+vec3(1.,.76,.32)*exp(-r*10.)+vec3(2.)*(1.-smoothstep(.089,.092,r))),1.);
 #include <colorspace_fragment>
 }`,
    }),
  )
  root.add(sky)
  const floor = texture((c, n) => {
    c.fillStyle = night ? '#264443' : '#576133'
    c.fillRect(0, 0, n, n)
    for (let y = 0; y < n; y++) {
      const z = (y / n) * 72 - 50
      const x = n * (0.5 + trail(z) / 72)
      const grad = c.createLinearGradient(x - 59, 0, x + 59, 0)
      ;['#48502a', '#96683d', '#b27f52', '#96683d', '#48502a'].forEach((v, k) =>
        grad.addColorStop(k * 0.25, v),
      )
      c.fillStyle = grad
      c.fillRect(x - 59, y, 118, 1)
    }
    for (let i = 0; i < 290000; i++) {
      const y = rand() * n,
        z = (y / n) * 72 - 50,
        x = rand() * n
      const path = Math.abs((x / n) * 72 - 36 - trail(z)) < 1.24 + rand() * 0.64
      c.fillStyle = path
        ? rand() < 0.5
          ? '#77503433'
          : '#efbd8833'
        : rand() < 0.5
          ? '#adb03922'
          : '#122c1922'
      c.fillRect(x, y, rand() * 6 + 1, rand() * 3 + 1)
    }
  }, 2048)
  floor.anisotropy = 8
  const ground = part(
    root,
    new T.MeshStandardMaterial({ map: floor }),
    0,
    0,
    -14,
    72,
    72,
    1,
    new T.PlaneGeometry(),
  )
  ground.rotation.x = -Math.PI / 2
  ground.castShadow = false
  for (let i = 0; i < 182; i++) {
    const side = i % 2 ? 1 : -1,
      z = 9 - rand() * 56,
      x = side * (i < 48 ? 4.9 + rand() * 3 : 8 + rand() * 19) + trail(z) * 0.5
    const r = 0.32 + rand() * 0.63,
      H = 7.5 + rand() * 6,
      lean = rand() * 0.098 - 0.049
    if (index === 6 && z > -22 && Math.abs(x) < 8) continue
    if (z > -31) walls.push([x, z, r])
    const wood = rand() > 0.5 ? '#573528' : '#422e28'
    trunk(wood, x, H / 2, z, r, H + 0.2, r, 0, 0, lean)
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047
      trunk(
        wood,
        x + Math.sin(a) * r * 0.68,
        0.13,
        z + Math.cos(a) * r * 0.68,
        r * 0.33,
        1.86 * r,
        r * 0.35,
        -0.87,
        a,
      )
      const L = 2 + rand() * 3
      trunk(
        wood,
        x + Math.sin(a) * L * 0.31 - lean * H * 0.7,
        H * 0.72,
        z + Math.cos(a) * L * 0.31,
        r * 0.36,
        L,
        r * 0.36,
        0.88,
        a,
      )
      const leaves =
        index === 5 || night
          ? ['#ca5762', '#933359', '#f59c80']
          : ['#183b31', '#386040', '#597635']
      const tx = x + Math.sin(a) * L * 0.67,
        tz = z + Math.cos(a) * L * 0.67
      clump(leaves[k % 3], tx, H * 0.72 + 1.8, tz, 2.7, 1.65, 2.5, a, a)
      for (let j = 0; j < 9; j++)
        clump(
          leaves[j % 3],
          tx + rand() * 4 - 2,
          H * 0.72 + 0.6 + rand(),
          tz + rand() * 4 - 2,
          0.61,
          0.38,
          0.53,
          a,
          j,
        )
    }
  }
  for (let i = 0; i < 33000; i++) {
    let z = 7 - rand() * 43,
      x = rand() * 23 - 11.5,
      d = Math.abs(x - trail(z))
    if (d < 1.15 + rand() * 0.67) continue
    const h = 0.09 + rand() ** 2 * 0.39
    grass(
      ['#839438', '#a9a343', '#415630', '#69772b'][i % 4],
      x,
      0,
      z,
      0.032 + rand() * 0.061,
      h,
      0.31,
      0,
      rand() * 6,
    )
    if (i % 28 === 0) {
      const c = ['#ffd957', '#fff4ce', tint, '#d98565'][
        i % 4 || Math.floor(rand() * 4)
      ]
      for (let k = 0; k < 5; k++)
        clump(
          c,
          x + 0.044 * Math.cos(k * 1.26),
          h,
          z + 0.044 * Math.sin(k * 1.26),
          0.041,
          0.029,
          0.045,
        )
    }
    if (i % 111 === 0 && d > 2.8) {
      const s = 0.12 + rand() * 0.38
      clump('#51564a', x, 0.037, z, s, s * 0.78, s * 1.21, 0, i)
    }
  }
  if (index === 1 || index === 3)
    for (let k = 0; k < 10; k++) {
      const x = k % 2 ? 4 : -4,
        z = -k * 2.6
      walls.push([x, z, 1.17])
      brick('#4b2622', x, 1.7, z, 0.5, 3.4, 2.51)
      for (let a = 0; a < 6; a++) {
        brick('#925734', x, a * 0.56, z, 0.94, 0.08, 2.51)
        for (let b = 0; b < 16; b++)
          brick(
            ['#942e26', '#27625d', '#bc843e', '#483247'][
              Math.floor(rand() * 4)
            ],
            x * 0.926,
            a * 0.56 + 0.26,
            z - 1.13 + b * 0.15,
            0.32,
            0.32 + rand() * 0.2,
            0.14,
          )
      }
    }
  if (index === 2 || index === 5 || night)
    for (let i = night ? 7 : 0; i < 18; i++) {
      let z = -i * 1.6
      for (let s of [-1, 1]) {
        const x = trail(z) + s * 3.4
        trunk('#e4bc89', x, 1.61, z, 0.2, 3.22, 0.2)
        clump(tint, x, 3.3, z, 0.53, 0.59, 0.53)
        glow(root, x, 3.3, z, 2, tint)
      }
    }
  for (const f of batches) f()
  const sun = new T.DirectionalLight(
    night ? '#ffaba6' : '#ffdd94',
    night ? 1.8 : 2.6,
  )
  sun.position.set(7, 12, -26)
  sun.target.position.set(0, 0, -12)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, {
    left: -17,
    right: 17,
    top: 17,
    bottom: -17,
    near: 0.5,
    far: 56,
  })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.024
  root.add(
    sun,
    sun.target,
    new T.HemisphereLight(night ? '#adb9fa' : '#c7def6', '#ab6753', 1.08),
  )
  const rim = new T.DirectionalLight('#ffe4cf', 1.03)
  rim.position.set(-4, 7, 6)
  root.add(rim)
  const butterflies = [],
    gold = new T.MeshBasicMaterial({ color: '#fff79a', fog: false })
  for (let j = 0; j < 24; j++) {
    const b = group(root),
      wings = []
    for (const i of [-1, 1]) {
      const w = group(b)
      wings.push(w)
      part(w, gold, i * 0.086, 0.042, 0, 0.068, 0.119, 0.018).rotation.z =
        -i * 0.78
      part(w, gold, i * 0.064, -0.046, 0, 0.051, 0.061, 0.012)
    }
    glow(b, 0, 0, 0, 1.32)
    butterflies.push([
      b,
      wings,
      rand() * 11 - 5.5,
      rand() * 3 + 0.6,
      4 - rand() * 32,
    ])
  }
  const points = new T.BufferGeometry(),
    coords = Array.from({ length: 1500 }, (_, i) =>
      i % 3 === 0
        ? rand() * 21 - 10
        : i % 3 === 1
          ? rand() * 7
          : rand() * 38 - 32,
    )
  points.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  const pollen = new T.Points(
    points,
    new T.PointsMaterial({
      map: lightMap,
      color: '#ffdf72',
      size: 0.22,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  )
  root.add(pollen)
  return {
    walls,
    tint,
    update(t, cam) {
      sky.position.copy(cam.position)
      pollen.position.set(Math.sin(t * 0.45), Math.sin(t * 0.63) * 0.43, 0)
      butterflies.forEach(([b, w, x, y, z], i) => {
        b.position.set(
          x + 1.3 * Math.cos(i + t * 0.7),
          y + 0.43 * Math.sin(t * 1.6 + i),
          z + Math.sin(i + t),
        )
        b.rotation.y = Math.sin(i + t) * 0.83
        w[0].rotation.y = -(w[1].rotation.y = Math.sin(t * 14 + i) * 1.16)
      })
    },
  }
}
