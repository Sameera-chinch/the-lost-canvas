import * as T from 'three'
export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
const sphere = new T.SphereGeometry(1, 24, 16),
  cube = new T.BoxGeometry()
export function part(p, c, x, y, z, a, b, d, geo = sphere) {
  const m = new T.Mesh(
    geo,
    c.isMaterial
      ? c
      : new T.MeshStandardMaterial({ color: c, roughness: 0.77 }),
  )
  m.position.set(x, y, z)
  m.scale.set(a, b, d)
  p.add(m)
  m.castShadow = m.receiveShadow = true
  return m
}
export const box = (...args) => part(...args, cube)
function line(p, c, r, ...pts) {
  return part(
    p,
    c,
    0,
    0,
    0,
    1,
    1,
    1,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
      16,
      r,
      8,
    ),
  )
}
export function actor(parent, dog, s) {
  const root = group(parent),
    pivot = group(root, 0, 0.65),
    body = group(pivot, 0, -0.65)
  const hair = s.hair,
    skin = s.skin,
    coat = s.coat,
    cloth = s.dress,
    cream = '#ffe4bc',
    dark = '#261621',
    gold = '#ffbf42'
  const h = group(body, 0, dog ? 0.79 : 1.69, dog ? 0.35 : 0),
    legs = [],
    arms = [],
    ears = []
  let tail, skirt
  if (!dog) {
    part(h, skin, 0, 0, 0, 0.357, 0.38, 0.335)
    part(h, hair, 0, 0.089, -0.058, 0.393, 0.386, 0.36)
    part(h, hair, -0.21, 0.422, -0.13, 0.22, 0.209, 0.22)
    part(h, s.ribbon, -0.184, 0.343, -0.085, 0.205, 0.056, 0.212).rotation.z =
      0.35
    for (let i = -2; i <= 2; i++)
      part(
        h,
        hair,
        -0.22 + i * 0.057,
        0.444,
        -0.052,
        0.067,
        0.165,
        0.145,
      ).rotation.z = 0.25
    part(h, hair, -0.128, 0.245, 0.225, 0.26, 0.111, 0.116).rotation.z = 0.41
    part(h, hair, 0.23, 0.232, 0.19, 0.16, 0.087, 0.103).rotation.z = -0.73
    for (const i of [-1, 1]) {
      part(h, skin, i * 0.335, -0.037, 0, 0.063, 0.086, 0.057)
      part(h, gold, i * 0.36, -0.102, 0.041, 0.024, 0.027, 0.021)
      part(
        h,
        skin,
        i * 0.176,
        -0.088,
        0.264,
        0.081,
        0.037,
        0.021,
      ).material.color.lerp(new T.Color('#c33530'), 0.37)
      line(
        h,
        hair,
        0.016,
        [i * 0.068, 0.121, 0.3],
        [i * 0.146, 0.15, 0.28],
        [i * 0.206, 0.13, 0.241],
      )
      const arm = group(body, i * 0.183, 1.244)
      arms.push(arm)
      part(arm, skin, 0, -0.235, 0, 0.061, 0.27, 0.063)
      part(arm, skin, 0, -0.488, 0.012, 0.069, 0.089, 0.064)
      part(arm, cloth, 0, -0.044, 0, 0.082, 0.098, 0.09)
      const leg = group(body, i * 0.114, 0.7)
      legs.push(leg)
      part(leg, skin, 0, -0.298, 0, 0.079, 0.341, 0.084)
      part(leg, hair, 0, -0.617, 0.039, 0.095, 0.079, 0.147)
      part(leg, cloth, 0, -0.569, 0.069, 0.091, 0.022, 0.077)
    }
    part(h, skin, 0, -0.064, 0.328, 0.037, 0.028, 0.03)
    line(
      h,
      '#8f3934',
      0.011,
      [-0.077, -0.133, 0.302],
      [0, -0.157, 0.309],
      [0.077, -0.133, 0.302],
    )
    part(body, skin, 0, 1.341, 0, 0.091, 0.175, 0.091)
    part(body, cloth, 0, 1.105, 0, 0.205, 0.245, 0.154)
    skirt = group(body, 0, 0.989)
    const geo = new T.CylinderGeometry(0.174, 0.377, 0.475, 80, 10)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      let a = Math.atan2(pos.getX(i), pos.getZ(i)),
        k = 1 + 0.055 * Math.cos(a * 13) * (0.5 - pos.getY(i) * 2)
      pos.setXYZ(
        i,
        k * pos.getX(i),
        pos.getY(i) + 0.012 * Math.sin(5 * a),
        k * pos.getZ(i),
      )
    }
    geo.computeVertexNormals()
    part(skirt, cloth, 0, -0.234, 0, 1, 1, 1, geo)
    part(body, s.ribbon, 0, 0.99, 0, 0.195, 0.043, 0.16)
    for (const i of [-1, 1])
      part(
        body,
        s.ribbon,
        i * 0.079,
        0.983,
        -0.16,
        0.092,
        0.062,
        0.044,
      ).rotation.z = i * 0.38
  } else {
    part(body, coat, 0, 0.474, 0, 0.243, 0.259, 0.456)
    part(body, cream, 0, 0.454, 0.268, 0.187, 0.224, 0.188)
    part(body, s.collar, 0, 0.657, 0.308, 0.235, 0.072, 0.223)
    part(body, gold, 0, 0.608, 0.53, 0.049, 0.06, 0.023)
    part(h, coat, 0, 0.065, 0, 0.32, 0.304, 0.309)
    part(h, cream, 0, -0.042, 0.235, 0.197, 0.143, 0.196)
    part(h, dark, 0, 0.014, 0.41, 0.075, 0.054, 0.052)
    part(h, '#ec7480', 0, -0.151, 0.351, 0.065, 0.083, 0.032)
    line(
      h,
      dark,
      0.009,
      [-0.113, -0.09, 0.375],
      [0, -0.123, 0.398],
      [0.113, -0.09, 0.375],
    )
    for (const i of [-1, 1]) {
      const ear = group(h, i * 0.248, 0.215, 0)
      ears.push(ear)
      part(
        ear,
        new T.Color(coat).multiplyScalar(0.54),
        0,
        -0.176,
        0,
        0.109,
        0.222,
        0.153,
      )
      for (const j of [-1, 1]) {
        const leg = group(body, i * 0.145, 0.439, j * 0.249)
        legs.push(leg)
        part(leg, coat, 0, -0.153, 0, 0.082, 0.226, 0.104)
        part(leg, cream, 0, -0.363, 0.023, 0.091, 0.074, 0.131)
      }
    }
    tail = group(body, 0, 0.49, -0.32)
    line(tail, coat, 0.065, [0, 0, 0], [0, 0.096, -0.262], [0, 0.254, -0.37])
    part(tail, cream, 0, 0.26, -0.37, 0.065, 0.102, 0.066).rotation.x = -0.44
  }
  const eyes = []
  for (const i of [-1, 1]) {
    const e = group(
      h,
      i * (dog ? 0.127 : 0.135),
      dog ? 0.103 : 0.016,
      dog ? 0.26 : 0.298,
    )
    eyes.push(e)
    e.rotation.y = i * 0.31
    part(e, dark, 0, 0.006, 0, 0.076, 0.097, 0.04)
    part(e, '#fff5e3', 0, 0, 0.007, 0.074, 0.089, 0.04)
    part(
      e,
      dog ? '#6d3419' : '#593618',
      -i * 0.009,
      0,
      0.027,
      0.056,
      0.079,
      0.035,
    )
    part(e, '#100d13', -i * 0.009, 0.001, 0.044, 0.042, 0.064, 0.025)
    part(e, 'white', -0.021, 0.033, 0.066, 0.018, 0.021, 0.009)
    part(e, 'white', 0.017, -0.021, 0.068, 0.007, 0.008, 0.005)
  }
  root.userData.animate = (t, stride, speed, action, phase) => {
    const dance = action === 'dance',
      low = action === 'crouch',
      w = Math.sin(stride) * speed
    pivot.rotation.x = action === 'flip' ? Math.PI * 2 * phase : 0
    pivot.scale.y = low ? 0.67 : 1
    pivot.position.y =
      0.65 * pivot.scale.y +
      Math.abs(w) * 0.06 +
      0.01 * Math.sin(t * 3) +
      (dance ? 0.1 * Math.abs(Math.sin(t * 6)) : 0)
    body.rotation.z = dance ? 0.19 * Math.sin(t * 6) : w * 0.035
    h.rotation.y = 0.14 * Math.sin(t * 1.65)
    h.rotation.z = 0.07 * Math.sin(t * 2.1)
    h.rotation.x = (dog ? -0.13 : 0) + 0.05 * Math.sin(t * 2.8)
    eyes.forEach(
      (e) => (e.scale.y = Math.min(1, Math.abs(Math.sin(t * 0.92)) * 19)),
    )
    legs.forEach(
      (l, i) =>
        (l.rotation.x =
          (i === 0 || i === 3 ? 1 : -1) *
          (dance ? 0.55 * Math.sin(t * 6) : w * 0.69)),
    )
    arms.forEach((a, i) => {
      a.rotation.x = (i ? 1 : -1) * w * 0.71
      a.rotation.z =
        (i ? 1 : -1) * (dance ? 2 + 0.7 * Math.sin(t * 6) : phase ? 0.99 : 0.19)
    })
    ears.forEach(
      (e, i) => (e.rotation.z = (i ? 1 : -1) * (0.29 + 0.36 * Math.abs(w))),
    )
    if (tail) tail.rotation.y = 0.79 * Math.sin(t * 10)
    if (skirt) skirt.rotation.z = w * 0.083
  }
  return root
}
