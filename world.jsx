import { decorate } from './decor'
import { birthdayWorld, waypoint } from './birthday-world'
import React, { useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as T from 'three'
import { group, actor, part, box } from './actors'
import { forest, trail, glow, texture } from './forest'
const V = T.Vector3,
  clamp = T.MathUtils.clamp
export const keys = new Set(),
  control = {
    yaw: 0,
    pitch: 0.21,
    zoom: 4.4,
    joy: [0, 0],
    act: '',
    reset() {
      keys.clear()
      Object.assign(this, {
        yaw: 0,
        pitch: 0.21,
        zoom: 4.4,
        joy: [0, 0],
        act: '',
      })
    },
  }
export function moveCamera(x, y) {
  control.yaw -= x * 0.005
  control.pitch = clamp(control.pitch + y * 0.005, -0.24, 1.42)
}
function make(index, style, preview) {
  const root = new T.Group(),
    env = preview
      ? null
      : forest(root, index === 7 ? 5 : index === 8 ? 6 : index)
  const players = [false, true].map((dog, i) => {
    const obj = actor(root, dog, style)
    obj.position.set(i ? 1.06 : -0.33, 0, 0)
    obj.rotation.y = i ? -0.66 : 0.34
    const shadow = part(
      root,
      new T.MeshBasicMaterial({
        color: 0x1c0b04,
        map: texture((c, n) => {
          const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
          g.addColorStop(0, '#fff')
          g.addColorStop(1, '#fff0')
          c.fillStyle = g
          c.fillRect(0, 0, n, n)
        }, 128),
        transparent: true,
        depthWrite: false,
      }),
      0,
      0,
      0,
      1.52,
      1.28,
      1,
      new T.PlaneGeometry(),
    )
    shadow.rotation.x = -Math.PI / 2
    shadow.castShadow = false
    shadow.visible = !preview
    return {
      obj,
      shadow,
      p: obj.position,
      v: new V(),
      stride: 0,
      time: 0,
      action: '',
      vy: 0,
    }
  })
  if (preview) {
    root.add(new T.HemisphereLight('#fff5df', '#efb494', 1.93))
    const sun = new T.DirectionalLight('#ffefcd', 2.4)
    sun.position.set(4, 6, 4)
    root.add(sun)
    return { root, players }
  }
  const goal = group(root, trail(-10), 0, -10),
    portal = group(root, trail(-24), 0, -24)
  const shine = new T.MeshBasicMaterial({ color: '#fff4a4' })
  const book = group(goal)
  for (const i of [-1, 1]) {
    const page = group(book)
    page.rotation.z = i * 0.34
    box(page, '#7c3722', i * 0.321, 0, 0, 0.665, 0.13, 0.89)
    box(page, '#ffde8d', i * 0.32, 0.068, 0, 0.63, 0.095, 0.84)
    for (let k = 0; k < 5; k++)
      box(page, shine, i * 0.313, 0.121, -0.26 + k * 0.115, 0.42, 0.008, 0.024)
  }
  glow(book, 0, 0.27, 0, 2.6)
  const beam = new T.PointLight('#ffaf38', 5, 4)
  book.add(beam)
  const ring = part(
    portal,
    '#bb7934',
    0,
    1.91,
    0,
    1,
    1,
    1,
    new T.TorusGeometry(1.68, 0.129, 12, 64),
  )
  const door = part(
    portal,
    new T.MeshBasicMaterial({
      color: '#fff3a3',
      transparent: true,
      opacity: 0.8,
      side: T.DoubleSide,
    }),
    0,
    1.91,
    0,
    1,
    1,
    1,
    new T.CircleGeometry(1.63, 64),
  )
  glow(portal, 0, 1.98, 0.23, 7)
  for (let k = 0; k < 20; k++)
    part(
      portal,
      shine,
      1.68 * Math.cos(k * 0.314),
      1.91 + 1.68 * Math.sin(k * 0.314),
      0.135,
      0.056,
      0.056,
      0.056,
    )
  const steps = []
  if (index < 7) {
    for (let i = 0; i < 3; i++) {
      const z = -18 - i * 1.45,
        h = (i + 1) * 0.56
      box(root, '#796044', trail(z), h / 2, z, 4, h, 1.45)
      box(root, '#8d963f', trail(z), h, z, 4.08, 0.06, 1.5)
      steps.push({ x: trail(z), z, h, w: 2, d: 0.725 })
    }
    box(root, '#846548', trail(-24), 0.84, -23.9, 6, 1.68, 4.55)
    steps.push({ x: trail(-24), z: -23.9, h: 1.68, w: 3, d: 2.28 })
    portal.position.y = 1.68
  }
  const secret = group(root, -3.85, 0.93, -5)
  part(secret, shine, 0, 0, 0, 1, 1, 1, new T.OctahedronGeometry(0.23))
  glow(secret, 0, 0, 0, 1.53)
  const bursts = []
  if (index === 6 || index === 8) {
    const fill = new T.PointLight('#ffe1bc', 14, 8)
    fill.position.set(0.5, 2.6, -3.5)
    root.add(fill)
  }
  if (index === 6 || index === 8)
    for (let j = 0; j < 6; j++) {
      const g = new T.BufferGeometry(),
        a = []
      for (let i = 0; i < 165; i++)
        a.push(
          ...new V()
            .randomDirection()
            .multiplyScalar(0.65 + Math.random() * 0.35)
            .toArray(),
        )
      g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
      const m = new T.Points(
        g,
        new T.PointsMaterial({
          color: ['#ffe16e', '#ff87b2', '#8ffffb'][j % 3],
          size: 0.164,
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          fog: false,
        }),
      )
      root.add(m)
      bursts.push(m)
    }
  return {
    root,
    decor:
      index >= 7 ? birthdayWorld(root, index === 8) : decorate(root, index),
    env,
    players,
    goal,
    book,
    portal,
    ring,
    door,
    steps,
    secret,
    bursts,
  }
}
function Scene({ game, preview, style, notify }) {
  const index = game.index
  const world = useMemo(
    () => make(index, style, preview),
    [index, style, preview],
  )
  useEffect(
    () => () => {
      const materials = new Set()
      world.root.traverse((o) => {
        if (o.isInstancedMesh || o.isLight) o.dispose?.()
        if (o.geometry && !o.isSprite) o.geometry.dispose()
        if (o.material) materials.add(o.material)
      })
      materials.forEach((m) => {
        m.map?.dispose()
        m.dispose()
      })
    },
    [world],
  )
  useFrame(({ camera }, delta) => {
    const dt = Math.min(0.08, delta),
      { env, players, goal, book, portal, steps, secret } = world
    const t = (world.t = (world.t || 0) + (game.paused && !preview ? 0 : dt))
    if (preview) {
      camera.position.set(0, 1.12, 4.7)
      camera.lookAt(0.26, 1, 0)
      players.forEach(({ obj }, i) => {
        obj.userData.animate(t, 0, 0, '', 0)
        obj.rotation.y = (i ? -0.54 : 0.29) + control.yaw
      })
      return
    }
    if (game.paused && world.ready) return
    const end = index === 6 || index === 8,
      active = players[game.who],
      other = players[1 - game.who],
      input = control.act
    control.act = ''
    const intro = index === 7 ? game.cinematic : t < 3.35 && !end
    if (intro && input === 'use') {
      if (index === 7) notify('enter')
      else world.t = 3.36
    }
    if (!intro && !end) {
      control.yaw += (+keys.has('arrowleft') - +keys.has('arrowright')) * dt * 2
      control.pitch = clamp(
        control.pitch + (+keys.has('arrowup') - +keys.has('arrowdown')) * dt,
        -0.24,
        1.42,
      )
      if (input === 'switch') notify('switch')
      if (input === 'stay') notify('stay')
      if (input === 'follow') notify('follow')
      if (input === 'dance' || input === 'crouch') {
        active.action = active.action === input ? '' : input
        active.time = 0
      }
      if ((input === 'jump' || input === 'flip') && active.vy === 0) {
        active.vy = 6.5
        active.time = 0
        active.action = input
      }
    }
    const yaw = control.yaw,
      dir = new V(
        +keys.has('d') - keys.has('a') + control.joy[0],
        0,
        +keys.has('s') - keys.has('w') + control.joy[1],
      )
        .applyAxisAngle(new V(0, 1, 0), yaw)
        .clampLength(0, 1)
    const level = (x, z) =>
      steps.find(
        (s) => Math.abs(z - s.z) <= s.d + 0.001 && Math.abs(x - s.x) <= s.w,
      )?.h || 0
    players.forEach((a, i) => {
      let { p, obj, v } = a
      const manual = a === active
      const target = manual
        ? dir
            .clone()
            .multiplyScalar(
              a.action === 'crouch' ? 1.45 : keys.has('shift') ? 6.5 : 3.52,
            )
        : active.p.clone().sub(p)
      if (!manual) {
        target.y = 0
        const dist = target.length()
        if (dist < 1.48 || game.wait) target.setScalar(0)
        else target.normalize().multiplyScalar(Math.min(7, (dist - 1.25) * 3))
        if (dist > 8 && !game.wait) p.copy(active.p).add(new V(0.8, 0, 0.5))
      }
      if (intro || end) target.setScalar(0)
      v.lerp(target, 1 - Math.exp(-13 * dt))
      if (input === 'stop' && manual) {
        keys.clear()
        control.joy = [0, 0]
        v.setScalar(0)
        if (!a.vy) a.action = ''
      }
      if (end) {
        p.set(i ? 0.83 : -0.48, 0, -6)
        a.action = 'dance'
      }
      const next = p.clone().addScaledVector(v, dt)
      next.x = clamp(next.x, -8, 8)
      next.z = clamp(next.z, -29, 4)
      for (const [x, z, r] of env.walls) {
        const dx = next.x - x,
          dz = next.z - z,
          d = Math.hypot(dx, dz) || 0.001
        if (d < r + 0.33) {
          next.x = x + (dx * (r + 0.33)) / d
          next.z = z + (dz * (r + 0.33)) / d
        }
      }
      const h = level(next.x, next.z)
      if (h <= p.y + 0.09) {
        p.x = next.x
        p.z = next.z
      } else if (
        h - p.y < 0.74 &&
        (!manual || keys.has('r') || input === 'climb') &&
        !a.vy
      ) {
        a.vy = 4.85
        a.action = 'jump'
        a.time = 0
      }
      const ground = level(p.x, p.z)
      a.vy -= 17 * dt
      p.y += a.vy * dt
      if (p.y <= ground) {
        p.y = ground
        a.vy = 0
        if (['jump', 'flip'].includes(a.action)) a.action = ''
      }
      a.shadow.position.set(p.x, ground + 0.045, p.z)
      a.shadow.material.opacity = 0.8 / (1 + Math.abs(p.y - ground))
      const speed = v.length()
      if (speed > 0.14) {
        if (a.action === 'dance') a.action = ''
        const diff = Math.atan2(v.x, v.z) - obj.rotation.y
        obj.rotation.y +=
          Math.atan2(Math.sin(diff), Math.cos(diff)) * (1 - Math.exp(-14 * dt))
      }
      if (end) obj.rotation.y = i ? -0.35 : 0.24
      a.time += dt
      a.stride += speed * dt * (i ? 4 : 2.83)
      obj.userData.animate(
        t,
        a.stride,
        Math.min(1, speed * 0.32),
        a.action,
        a.vy ? Math.min(1, a.time / 0.72) : 0,
      )
    })
    const p = active.p
    goal.visible = !game.solved && !end && index !== 7
    book.position.y = 1.12 + 0.14 * Math.sin(t * 2)
    book.rotation.set(0.42, Math.sin(t) * 0.44, 0)
    portal.visible = game.solved && !end
    world.ring.rotation.z = t
    world.door.material.opacity = 0.68 + 0.23 * Math.sin(t * 3)
    secret.visible = !game.found && !end && index !== 7
    secret.rotation.y = t * 2
    secret.position.y = 1 + 0.18 * Math.sin(t * 2)
    let near =
      secret.visible && p.distanceTo(secret.position) < 2
        ? 'secret'
        : goal.visible && p.distanceTo(goal.position) < 2
          ? 'puzzle'
          : portal.visible && p.distanceTo(portal.position) < 1.85
            ? 'exit'
            : ''
    let dest = game.solved ? portal.position : goal.position
    if (index === 7) {
      const [x, z] = waypoint(game.stage, game.paws)
      dest = new V(x, 0, z)
      const distance = Math.hypot(x - p.x, z - p.z)
      if (game.stage === 3 && game.paws < 3) {
        if (distance < 1.48 && world.paw !== game.paws) {
          world.paw = game.paws
          notify('paw')
        }
      } else if (distance < 2.12) near = 'station'
    }
    if (near && input === 'use' && !intro) notify(near)
    const bearing = Math.atan2(dest.x - p.x, p.z - dest.z) + yaw
    const hud = intro
      ? 'intro'
      : near ||
        Math.round(Math.hypot(dest.x - p.x, dest.z - p.z)) +
          '|' +
          Math.round(bearing * 10)
    if (hud !== world.hud) {
      world.hud = hud
      notify('hud', hud)
    }
    const look = p.clone()
    look.y += game.who ? 0.73 : 1.26
    const radius = control.zoom,
      angle = control.pitch
    const offset = new V(
      Math.sin(yaw) * Math.cos(angle),
      Math.sin(angle),
      Math.cos(yaw) * Math.cos(angle),
    )
    let len = radius
    for (const [x, z, r] of env.walls) {
      const dx = x - p.x,
        dz = z - p.z,
        q = dx * offset.x + dz * offset.z
      if (
        q > 0 &&
        q < len &&
        Math.hypot(dx - offset.x * q, dz - offset.z * q) < r + 0.22
      )
        len = Math.min(len, Math.max(0.76, q - r - 0.15))
    }
    const pos = look.clone().addScaledVector(offset, len)
    pos.y = Math.max(0.33, pos.y)
    if (intro) {
      const u = T.MathUtils.smoothstep(t, 0, 3.35)
      pos.set(-1.8 + 1.47 * u, 1.15 + u, 3.95 + 0.4 * u)
      look.set(0.22 - 0.55 * u, 1.08 + 0.18 * u, 0)
      if (index === 7) {
        const arc = T.MathUtils.smoothstep(t, 0, 5.4)
        pos.set(-3.8 + arc * 4, 1.03 + arc * 0.54, 3.4 + arc * 1.1)
        look.set(0.12, 1.25, 0)
      }
    }
    if (end) {
      pos.set(
        Math.sin(t * 0.24) * 1.16,
        1.21 + Math.sin(t * 0.39) * 0.21,
        -0.72,
      )
      look.set(0, 1.73, -6)
      if (index === 8) {
        const opening = 1 - T.MathUtils.smoothstep(t, 0, 4)
        pos.z += Math.max(0, 5.9 / camera.aspect - 5.28) + opening * 2
        pos.y += opening * 1.85
        pos.x *= Math.min(camera.aspect, 1)
      }
      world.bursts.forEach((b, i) => {
        const u = (t * 0.39 + i / 6) % 1
        b.visible = index !== 8 || t > 2.25
        b.position.set(
          ((i % 3) - 1) * 5.5,
          4.9 + i * 0.38 - u * u * 2,
          -13 - i * 0.6,
        )
        b.scale.setScalar(3.7 * Math.sqrt(u))
        b.material.opacity = 1 - u * u
      })
    }
    camera.position.lerp(pos, world.ready ? 1 - Math.exp(-14 * dt) : 1)
    camera.lookAt(look)
    world.ready = true
    env.update(t, camera)
    if (index >= 7) world.decor(t, game, camera)
    else world.decor(t, p, game.solved)
  })
  return (
    <>
      <primitive object={world.root} />
      {!preview && (
        <fogExp2
          attach="fog"
          args={[
            index === 6 || index === 8 || index === 3
              ? '#42264e'
              : world.env.tint,
            index === 6 || index === 8 ? 0.041 : 0.033,
          ]}
        />
      )}
    </>
  )
}
export default function World(props) {
  return (
    <Canvas
      frameloop={props.game.paused && !props.preview ? 'demand' : 'always'}
      shadows={{ type: T.PCFShadowMap }}
      dpr={[1, 1.6]}
      camera={{ fov: props.preview ? 33 : 53, near: 0.04, far: 115 }}
      gl={{ antialias: true, alpha: true }}
    >
      <Scene {...props} />
    </Canvas>
  )
}
