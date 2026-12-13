import { district } from './district'
import { target } from './cases'
import { keys, control } from './world'
import React, { useMemo, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as T from 'three'
import { actor, part } from './actors'
import { forest, texture } from './forest'
const V = T.Vector3,
  clamp = T.MathUtils.clamp

function make(index, style) {
  const root = new T.Group(),
    env = forest(root, index)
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
    shadow.visible = true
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

  const area = district(root, index, env, players, style)
  const motes = []
  if (index === 6) {
    const colors = [
      '#fcae68',
      '#f57c92',
      '#3ae6ec',
      '#fff480',
      '#bd8cff',
      '#fdc57c',
    ]
    for (let i = 0; i < 6; i++) {
      const a = []
      for (let j = 0; j < 145; j++)
        a.push(
          ...new V()
            .randomDirection()
            .multiplyScalar(1 + Math.random())
            .toArray(),
        )
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(a, 3))
      const m = new T.Points(
        g,
        new T.PointsMaterial({
          color: colors[i],
          size: 0.1,
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      )
      root.add(m)
      m.visible = false
      motes.push(m)
    }
  }
  return { root, players, env, area, motes }
}
function Scene({ game, style, notify }) {
  const { index, r, phase } = game
  const world = useMemo(() => make(index, style), [index, style])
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
    if (game.paused && world.ready) return
    const dt = Math.min(0.08, delta),
      { env, players, area } = world,
      steps = area.stairs
    const t = (world.t = (world.t || 0) + dt)
    const active = players[game.who],
      input = control.act
    control.act = ''
    const end = phase === 'closing',
      intro = phase === 'intro',
      closing = end ? (world.closing = (world.closing || 0) + dt) : 0
    if ((intro || end) && input === 'use') notify('skip')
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
        p.set(i ? 0.84 : -0.55, 0, -22.5)
        a.vy = 0
        v.setScalar(0)
        a.action = index === 6 && closing > 3 ? 'dance' : ''
      }
      const next = p.clone().addScaledVector(v, dt)
      next.x = clamp(next.x, -8, 8)
      next.z = clamp(next.z, -27, 4)
      if (
        !end &&
        next.z < -17.02 &&
        p.z >= -17.02 &&
        ((r.tracks || 0) < 3 || Math.abs(next.x) > 1.98)
      )
        next.z = -17.02
      if (!end && next.z > -17.97 && p.z <= -17.97 && Math.abs(next.x) > 1.98)
        next.z = -17.97
      if (!end && Math.abs(next.z + 17.48) < 0.46 && Math.abs(next.x) > 1.98)
        next.x = Math.sign(next.x) * 1.98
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

    const goal = target(index, r, game.who)
    const map = {
      field: area.field,
      voice: area.voice,
      track: area.tracks[r.tracks || 0],
      relic: area.relic,
      exit: area.exit,
    }
    const aim = map[goal]
    const distance = (g) => Math.hypot(p.x - g.position.x, p.z - g.position.z)
    let near = ''
    if (!r.secret && distance(area.secret) < 1.28) near = 'secret'
    else if (!r.field && distance(area.field) < 1.99) near = 'field'
    else if (!r.voice && distance(area.voice) < 1.96) near = 'voice'
    else if (!r.relic && r.tracks === 3 && distance(area.relic) < 1.94)
      near = 'relic'
    else if (goal === 'board' || goal === 'puzzle') near = goal
    if (!intro && !end) {
      if (
        game.who &&
        map.track &&
        distance(map.track) < 1.34 &&
        world.track !== (r.tracks || 0)
      ) {
        world.track = r.tracks || 0
        notify('track')
      }
      if (near && input === 'use') notify(near)
      if (r.solved && distance(area.exit) < 2.45 && !world.leaving) {
        world.leaving = true
        notify('arrive')
      }
    }
    const bearing = aim
      ? Math.atan2(aim.position.x - p.x, p.z - aim.position.z) + yaw
      : 0
    const hud = [
      near,
      aim ? Math.round(distance(aim)) : -1,
      Math.round(bearing * 10),
    ].join('|')
    if (hud !== world.hud) {
      world.hud = hud
      notify('hud', hud)
    }
    const look = p.clone()
    look.y += game.who ? 0.73 : 1.26
    const radius =
        control.zoom + Math.min(2.6, Math.max(0, 2 / camera.aspect - 2)),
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
      const u = T.MathUtils.smoothstep(t, 0, 3.75)
      pos.set(
        -3.05 * (1 - u),
        1.16 + 1.32 * u,
        3.6 + u + Math.max(0, 1.6 / camera.aspect - 2),
      )
      look.set(0.26 - 0.45 * u, 1.29, -u * 0.43)
    }
    if (end) {
      const final = index === 6,
        u = T.MathUtils.smoothstep(closing, 0, 4)
      const angle = final
        ? Math.sin(closing * 0.44) * 0.29 +
          [-0.36, 0.35, -0.13, 0.25, 0][game.ending]
        : 0.48 * (1 - u)
      const d =
        4.5 +
        u * 1.15 +
        (final ? [0.5, -0.42, 0.23, 0.52, -0.58][game.ending] : 0) +
        Math.max(0, 3 / camera.aspect - 3)
      pos.set(
        d * Math.sin(angle),
        1.08 + u * 0.75 + (final ? [0.44, 0, -0.62, 0.22, 0][game.ending] : 0),
        -22.5 + d * Math.cos(angle),
      )
      look.set(0, 1.45, -22.5)
      world.motes.forEach((o, i) => {
        const k = (closing * 0.39 + i / 6) % 1
        o.visible = closing > 1.35
        o.position.set(((i % 3) - 1) * 3.5, 3.1 + i * 0.36 - k * k, -26.5)
        o.scale.setScalar(Math.sqrt(k) * 1.6)
        o.material.opacity = 1 - k
      })
    }
    camera.position.lerp(pos, world.ready ? 1 - Math.exp(-12 * dt) : 1)
    camera.lookAt(look)
    world.ready = true
    env.update(t, camera)
    area.update(t, p, r, game.who, aim, closing, game.ending)
  })
  return (
    <>
      <primitive object={world.root} />
      <fogExp2
        attach="fog"
        args={[
          index === 6 || index === 3 ? '#42264e' : world.env.tint,
          index === 6 ? 0.041 : 0.033,
        ]}
      />
    </>
  )
}
export default function InvestigationScene(props) {
  return (
    <Canvas
      frameloop={props.game.paused ? 'demand' : 'always'}
      shadows={{ type: T.PCFShadowMap }}
      dpr={[1, 1.6]}
      camera={{ fov: 53, near: 0.04, far: 115 }}
      gl={{ antialias: true }}
    >
      <Scene {...props} />
    </Canvas>
  )
}
