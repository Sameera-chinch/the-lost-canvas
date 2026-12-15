import * as T from 'three'
import { roads, sites, lanterns, W, H } from './country'
export const scale = 0.06
export const offsets = [4.6, -5.7, -4, 4.8, 1, 4, -5, 5, 4, 4, -6]
const { sin, cos, abs, max, min } = Math
const river = (z: number) => 92 + 4 * sin(z * 0.12)
const bank = (x: number, z: number) => abs(x - river(z))
function elevation(x: number, z: number) {
  const d = bank(x, z)
  return (
    (0.95 * sin(x * 0.166) * cos(z * 0.127) +
      1.35 * cos(x * 0.068 + z * 0.09) +
      0.32 * sin(0.23 * z)) *
      min(1, max(0, (d - 6) / 13)) -
    max(0, 4.1 - d) * 0.43
  )
}
export function floor(x: number, z: number) {
  return bank(x, z) < 5.4 ? 0.32 : elevation(x, z)
}
const V = T.Vector3
export function buildLand(scene: T.Scene, save: any, software: boolean) {
  let seed = 1234
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const box = new T.BoxGeometry(),
    rock = new T.IcosahedronGeometry(1, 0),
    cone = new T.ConeGeometry(1, 1, 8),
    post = new T.CylinderGeometry(1, 1, 1, 10)
  const mat = new T.MeshLambertMaterial({ flatShading: true })
  const bright = new T.MeshBasicMaterial()
  // Cut away foreground foliage and buildings between the camera and the party.
  const focus = new V()
  for (const material of [mat, bright])
    material.onBeforeCompile = (shader) => {
      shader.uniforms.party = { value: focus }
      shader.vertexShader =
        'varying vec3 sceneryPoint;\n' +
        shader.vertexShader.replace(
          '#include <project_vertex>',
          `
 #include <project_vertex>
 sceneryPoint=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
 `,
        )
      shader.fragmentShader =
        'varying vec3 sceneryPoint;uniform vec3 party;\n' +
        shader.fragmentShader.replace(
          '#include <clipping_planes_fragment>',
          `
 #include <clipping_planes_fragment>
 vec3 toward=party-cameraPosition;
 float f=dot(sceneryPoint-cameraPosition,toward)/dot(toward,toward);
 if(f<.98 && length(toward)<16. && distance(sceneryPoint,cameraPosition+f*toward)<1.55)discard;
 `,
        )
    }
  const batches = new Map<
    string,
    { geo: T.BufferGeometry; lit: boolean; items: [T.Matrix4, T.Color][] }
  >()
  const dummy = new T.Object3D()
  // Batch scenery in spatial tiles so the camera can cull distant details.
  function add(
    geo: T.BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    ry = 0,
    lit = false,
  ) {
    const key = [geo.id, lit, Math.floor(x / 45), Math.floor(z / 45)].join('/')
    if (!batches.has(key)) batches.set(key, { geo, lit, items: [] })
    dummy.position.set(x, y, z)
    dummy.rotation.set(0, ry, rz)
    dummy.scale.set(w, h, d)
    dummy.updateMatrix()
    batches.get(key)!.items.push([dummy.matrix.clone(), new T.Color(color)])
  }
  const mesh = (geometry: T.BufferGeometry, material: T.Material) => {
    const m = new T.Mesh(geometry, material)
    scene.add(m)
    return m
  }
  const width = W * scale,
    depth = H * scale
  const earth = new T.PlaneGeometry(width + 24, depth + 24, 224, 160)
  earth.rotateX(-Math.PI / 2)
  earth.translate(width / 2, 0, depth / 2)
  const pos = earth.attributes.position,
    colors = []
  const roadPoints = roads.flatMap((r) =>
    r.points.map((p) => [p.x * scale, p.y * scale]),
  )
  const onRoad = (x: number, z: number, r: number) =>
    roadPoints.some(([a, b]) => (a - x) ** 2 + (b - z) ** 2 < r * r)
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      z = pos.getZ(i),
      y = elevation(x, z)
    pos.setY(i, y)
    const c = new T.Color(
      bank(x, z) < 4.9
        ? '#eac987'
        : x > 100
          ? '#609586'
          : z < 45
            ? '#75a475'
            : '#98b757',
    )
    c.lerp(
      new T.Color('#eec665'),
      0.12 + 0.18 * sin(z * 0.45 + x * 0.2),
    ).multiplyScalar(
      0.78 + random() * 0.22 + 0.12 * sin(x * 0.48) * sin(z * 0.37),
    )
    colors.push(c.r, c.g, c.b)
  }
  earth.setAttribute('color', new T.Float32BufferAttribute(colors, 3))
  earth.computeVertexNormals()
  const ground = mesh(
    earth,
    new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }),
  )
  // A single indexed ribbon hugs the land. The planks use the same tangents.
  const vertices: number[] = [],
    indices: number[] = [],
    pigment: number[] = []
  for (const road of roads) {
    const curve = new T.CatmullRomCurve3(
      road.points.map((p) => new V(p.x * scale, 0, p.y * scale)),
    )
    const n = Math.ceil((road.length * scale) / 0.46)
    for (let i = 0; i <= n; i++) {
      const p = curve.getPoint(i / n),
        dir = curve.getTangent(i / n),
        a = Math.atan2(dir.x, dir.z)
      const bridge = bank(p.x, p.z) < 5.3
      const k = vertices.length / 3
      for (const u of [-1.9, -1.43, 0, 1.43, 1.9]) {
        const x = p.x + u * cos(a),
          z = p.z - u * sin(a)
        vertices.push(x, bridge ? 0.14 : floor(x, z) + 0.055, z)
        const c = new T.Color(
          bridge ? '#75402a' : abs(u) > 1.5 ? '#b69352' : '#e9c080',
        ).multiplyScalar(0.87 + random() * 0.13)
        pigment.push(c.r, c.g, c.b)
      }
      if (i)
        for (let j = k; j < k + 4; j++)
          indices.push(j - 5, j, j + 1, j - 5, j + 1, j - 4)
      if (bridge) {
        add(
          box,
          i % 2 ? '#9e5736' : '#ba7040',
          p.x,
          0.24,
          p.z,
          4.12,
          0.18,
          0.49,
          0,
          a,
        )
        for (const side of [-1, 1]) {
          const x = p.x + side * 1.93 * cos(a),
            z = p.z - side * 1.93 * sin(a)
          add(box, '#793b27', x, 1.15, z, 0.14, 0.13, 0.59, 0, a)
          if (i % 4 === 0) {
            add(post, '#673724', x, 0.26, z, 0.13, 2.32, 0.13)
            add(rock, '#ffda69', x, 1.5, z, 0.18, 0.2, 0.18, 0, 0, true)
          }
        }
      } else if (i % 17 === 4) {
        const x = p.x + 2.22 * cos(a),
          z = p.z - 2.22 * sin(a),
          y = floor(x, z)
        add(post, '#633721', x, y + 0.58, z, 0.07, 1.16, 0.07)
        add(box, '#ffe28c', x, y + 1.23, z, 0.32, 0.44, 0.32, 0, a, true)
        add(cone, '#713328', x, y + 1.56, z, 0.36, 0.27, 0.36)
      }
    }
  }
  const track = new T.BufferGeometry()
  track.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  track.setAttribute('color', new T.Float32BufferAttribute(pigment, 3))
  track.setIndex(indices)
  track.computeVertexNormals()
  mesh(
    track,
    new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }),
  )
  const water = new T.PlaneGeometry(21, depth + 24, 1, 120)
  water.rotateX(-Math.PI / 2)
  water.translate(92, -0.37, depth / 2)
  mesh(water, new T.MeshPhongMaterial({ color: '#289fac', shininess: 50 }))
  for (let i = 0; i < 380; i++) {
    const z = random() * depth
    add(
      box,
      '#9bdad1',
      river(z) + random() * 5 - 2.5,
      -0.34,
      z,
      0.1 + random() * 0.75,
      0.01,
      0.035,
    )
  }
  for (let i = 0; i < 66; i++) {
    const a = i * 2.4,
      r = 1 + random() * 0.22
    add(
      cone,
      i % 2 ? '#637b91' : '#527678',
      width / 2 + cos(a) * 132 * r,
      3,
      depth / 2 + sin(a) * 106 * r,
      16 + random() * 22,
      21 + random() * 55,
      26,
      0,
      a,
    )
  }
  // Bake soft contact shadows into the terrain once, including on low-power devices.
  const shade = (x: number, z: number, r: number) => {
    const col = Math.round(((x + 12) * 224) / (width + 24)),
      row = Math.round(((z + 12) * 160) / (depth + 24))
    const radius = Math.ceil(r * 1.2)
    for (let j = -radius; j <= radius; j++)
      for (let i = -radius; i <= radius; i++) {
        const k = (row + j) * 225 + col + i
        if (k < 0 || k >= pos.count) continue
        const t = Math.hypot(pos.getX(k) - x, pos.getZ(k) - z) / r
        if (t >= 1) continue
        const attr = earth.attributes.color
        attr.setXYZ(
          k,
          attr.getX(k) * (0.53 + 0.47 * t),
          attr.getY(k) * (0.64 + 0.36 * t),
          attr.getZ(k) * (0.85 + 0.15 * t),
        )
      }
  }
  function tree(x: number, z: number, s: number, leaf: string, pine: boolean) {
    const y = elevation(x, z)
    shade(x + 0.9 * s, z + 0.5 * s, 2.66 * s)
    add(post, '#643c26', x, y + 1.48 * s, z, 0.21 * s, 3.65 * s, 0.21 * s)
    if (pine) {
      for (let j = 0; j < 3; j++)
        add(
          cone,
          j === 0 ? '#255a49' : leaf,
          x,
          y + (2.45 + j * 1.1) * s,
          z,
          (1.65 - j * 0.3) * s,
          3.2 * s,
          (1.65 - j * 0.3) * s,
        )
    } else {
      for (let j = 0; j < 4; j++) {
        const a = j * 2.1
        add(
          rock,
          j === 3 ? '#efbc57' : leaf,
          x + cos(a) * s,
          y + (3.08 + j * 0.43) * s,
          z + sin(a) * s,
          1.63 * s,
          1.7 * s,
          1.6 * s,
          random(),
          a,
        )
      }
    }
  }
  for (let i = 0; i < (software ? 1250 : 2700); i++) {
    const x = random() * (width + 12) - 6,
      z = random() * (depth + 12) - 6
    if (
      bank(x, z) < 6 ||
      onRoad(x, z, 4.9) ||
      sites.some((p) => Math.hypot(p.x * scale - x, p.y * scale - z) < 10)
    )
      continue
    tree(
      x,
      z,
      0.56 + random() * 1.16,
      ['#347654', '#699a46', '#336951', '#db8339', '#4d9063'][i % 5],
      x > 100 || i % 4 === 0,
    )
  }
  for (let i = 0; i < (software ? 3400 : 13000); i++) {
    const x = random() * width,
      z = random() * depth
    if (bank(x, z) < 4.6 || onRoad(x, z, 2.35)) continue
    const y = elevation(x, z)
    const size = 0.12 + random() * 0.35
    add(
      cone,
      i % 2 ? '#77a638' : '#4c8739',
      x,
      y + size * 0.4,
      z,
      size * 0.42,
      size,
      size * 0.42,
      random() - 0.5,
    )
    if (i % 3 === 0)
      add(
        rock,
        ['#ffdf4d', '#fff3bc', '#f88d71', '#ffd2ea'][i % 4],
        x,
        y + size * 0.86,
        z,
        0.12,
        0.104,
        0.12,
      )
    if (i % 22 === 0) add(rock, '#7e856a', x, y, z, 0.65, 0.48, 0.7)
  }
  const wood = '#613725',
    cream = '#ffe5ad',
    red = '#b34026',
    gold = '#ffce54'
  const sails = new T.Group()
  scene.add(sails)
  sites.forEach((p, i) => {
    const x = p.x * scale + offsets[i],
      z = p.y * scale - (i === 10 ? -5 : 6.2),
      y = elevation(x, z)
    shade(x, z, 5)
    const block = (
      c: string,
      a: number,
      b: number,
      d: number,
      w: number,
      h: number,
      l: number,
      rz = 0,
    ) => add(box, c, x + a, y + b, z + d, w, h, l, rz)
    const pillar = (a: number, h: number, w: number, c = cream) =>
      add(post, c, x + a, y + h / 2 - 0.4, z, w, h + 0.8, w)
    const roof = (a: number, h: number, w: number, c = red) =>
      add(cone, c, x + a, y + h + w * 0.58, z, w, w * 1.2, w)
    function cottage(a: number, s: number, c: string) {
      block(cream, a, s * 1.22, 0, s * 3, s * 3.3, s * 2.8)
      for (const f of [-1, 1]) {
        block(
          c,
          a + f * 0.9 * s,
          s * 3.44,
          0,
          2.5 * s,
          0.29 * s,
          3.7 * s,
          -f * 0.7,
        )
        block(
          wood,
          a + f * 1.42 * s,
          s * 1.36,
          1.42 * s,
          0.18 * s,
          3 * s,
          0.14 * s,
        )
        add(
          box,
          '#ffc448',
          x + a + f * 0.93 * s,
          y + 1.6 * s,
          z + 1.43 * s,
          0.52 * s,
          0.78 * s,
          0.09 * s,
          0,
          0,
          true,
        )
      }
      block(wood, a, s, 1.45 * s, 0.9 * s, 2.15 * s, 0.14 * s)
      block(wood, a, 2.78 * s, 1.45 * s, 3.6 * s, 0.2 * s, 0.16 * s)
      block('#a05437', a + s, 3.7 * s, -0.5 * s, 0.55 * s, 1.9 * s, 0.62 * s)
    }
    if (i === 0) {
      pillar(0, 6.6, 1.92)
      roof(0, 6.1, 2.67)
      for (const h of [1, 4.2, 6.2]) add(post, wood, x, y + h, z, 2, 0.2, 2)
      block(wood, 0, 1, 1.92, 1.12, 2.35, 0.18)
      sails.position.set(x, y + 5.4, z + 2.24)
      for (let j = 0; j < 4; j++) {
        const arm = new T.Group()
        arm.rotation.z = (j * Math.PI) / 2
        sails.add(arm)
        for (const [w, h, u, v, c] of [
          [0.12, 4, 0, 2, wood],
          [0.73, 2.95, 0.4, 2.45, cream],
          [0.8, 0.22, 0.4, 3.77, red],
        ] as const) {
          const m = new T.Mesh(box, new T.MeshLambertMaterial({ color: c }))
          m.scale.set(w, h, 0.11)
          m.position.set(u, v, u ? 0.07 : 0)
          arm.add(m)
        }
      }
    } else if (i === 1) {
      cottage(0, 1.74, '#4b4656')
      for (const f of [-1, 1]) {
        pillar(f * 3.2, 5.5, 1.24)
        roof(f * 3.2, 5.2, 1.7)
      }
    } else if (i === 2 || i === 7 || i === 8) {
      tree(
        x,
        z,
        1.94,
        i === 7 ? '#d86a79' : i === 8 ? '#dc883e' : '#40aa84',
        false,
      )
      for (let n = 0; n < 16; n++) {
        const a = n * 2.4
        block(
          i === 7 ? cream : gold,
          cos(a) * 2.3,
          2.4 + random() * 2,
          sin(a) * 2.3,
          0.43,
          0.31,
          0.1,
          0.4 * sin(a),
        )
      }
    } else if (i === 3) {
      pillar(0, 10, 2, '#645576')
      roof(0, 10, 2.94, '#353258')
      for (let j = 0; j < 4; j++) block(gold, 0, 2 + j * 2, 2, 0.57, 1.3, 0.2)
    } else if (i === 4) {
      for (let j = -1; j <= 1; j++) cottage(j * 3.55, 1, red)
    } else if (i === 5) {
      for (const f of [-2, 2]) {
        pillar(f, 4, 1, wood)
        roof(f, 6, 1.55, '#29807b')
        add(cone, gold, x + f, y + 5, z, 1.05, 2, 1.05)
      }
    } else if (i === 6) {
      block(red, 0, 1, 0, 5, 2.4, 3)
      block(wood, 0, 3, -1.28, 5, 2.6, 0.32)
      for (let j = -3; j <= 3; j++)
        block(gold, j * 0.56, 2.8, 0, 0.31, 2 + 0.37 * j, 0.46)
    } else if (i === 9) {
      cottage(0, 0.85, '#365e4d')
      pillar(2, 5, 0.07, wood)
      block(red, 2.8, 4.5, 0, 1.6, 0.96, 0.1)
    } else {
      roof(0, -0.3, 2.8)
      block(wood, 0, 0.74, 1.61, 1.15, 1.6, 0.36)
    }
    const px = p.x * scale,
      pz = p.y * scale,
      py = floor(px, pz)
    add(post, '#c09855', px, py - 0.04, pz, 1.88, 0.21, 1.88)
    add(post, '#e6bf80', px, py + 0.034, pz, 1.7, 0.1, 1.7)
    for (let j = 0; j < 20; j++)
      add(
        rock,
        i < save.readLetters ? '#77ffe2' : gold,
        px + cos(j * 0.314) * 1.25,
        py + 0.16,
        pz + sin(j * 0.314) * 1.25,
        0.082,
        0.064,
        0.082,
        0,
        0,
        true,
      )
  })
  lanterns.forEach(({ x: a, y: b, id }) => {
    const x = a * scale,
      z = b * scale,
      y = floor(x, z)
    add(post, wood, x, y + 0.63, z, 0.092, 1.4, 0.092)
    add(
      rock,
      save.won.includes(id) ? '#4affc8' : '#ffb735',
      x,
      y + 1.56,
      z,
      0.41,
      0.51,
      0.41,
      0,
      0,
      true,
    )
    add(cone, '#98422b', x, y + 2.1, z, 0.49, 0.48, 0.49)
  })
  for (const { geo, lit, items } of batches.values()) {
    const m = new T.InstancedMesh(geo, lit ? bright : mat, items.length)
    items.forEach(([matrix, c], i) => {
      m.setMatrixAt(i, matrix)
      m.setColorAt(i, c)
    })
    scene.add(m)
  }
  return { ground, sails, focus }
}
