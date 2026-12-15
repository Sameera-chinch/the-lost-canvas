import React, { useMemo, useRef, useEffect, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as T from 'three'
import { actor } from './actors'
import { worlds, initial } from './story'

import { scenery } from './scenery'
import { input, clear } from './input'
type Props = {
  paused?: boolean
  world: number
  wins: number
  won: number[]
  prompt: React.RefObject<HTMLButtonElement | null>
  outfit: typeof initial
  calm: boolean
  preview?: boolean
  fallback: () => void
  near?: (n: number) => void
}
const V = T.Vector3
function paint(
  color: string,
  level: number,
  fill: {
    value: number
    origin: T.Vector3
    hero: T.Vector3
    dog: T.Vector3
    wind: number
  },
) {
  const mat = new T.MeshStandardMaterial({ color, roughness: 1 })
  mat.onBeforeCompile = (s) => {
    s.uniforms.fill = fill
    s.uniforms.origin = { value: fill.origin }
    s.uniforms.hero = { value: fill.hero }
    s.uniforms.dog = { value: fill.dog }
    s.uniforms.wind = {
      get value() {
        return fill.wind
      },
    }
    const bend = level === 0.13 || level === 0.36
    s.vertexShader =
      'varying vec3 locationOnPage; uniform vec3 hero; uniform float wind;\n' +
      s.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 instancePoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        instancePoint=instanceMatrix*instancePoint;
      #endif
      locationOnPage=(modelMatrix*instancePoint).xyz;
      ${
        bend
          ? `
      vec2 away=locationOnPage.xz-hero.xz;
      vec2 force=away*max(0.,1.25-length(away))+.11*vec2(sin(wind+instancePoint.x),cos(wind+instancePoint.z));
      transformed.xz+=force*max(0.,instancePoint.y);
      `
          : ''
      }
      #include <project_vertex>
    `,
      )
    s.fragmentShader =
      'varying vec3 locationOnPage;uniform vec3 origin,hero,dog; uniform float fill;\n' +
      s.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
 vec2 uvPaper = gl_FragCoord.xy;
 float grain=fract(sin(dot(floor(uvPaper/3.),vec2(12.9898,78.233)))*43758.545);
 float facing=abs(dot(normal,normalize(vViewPosition)));
 float light=dot(normal,normalize(vec3(-.4,.8,.5)));
 float band=.58+.23*smoothstep(-.15,.06,light)+.25*smoothstep(.48,.62,light);
 vec3 wash=diffuseColor.rgb*band+vec3(.27,.16,.035)*pow(1.-facing,2.);
 float hatch=step(.79,fract((uvPaper.x+uvPaper.y)/6.))*.14;
 float graphite=.4+.5*light-hatch;
 vec2 page=locationOnPage.xz;
 float roughnessEdge=sin(page.x*3.)*cos(page.y*3.4)*.04+grain*.045;
 float radius=clamp(length(page-origin.xz)/19.+roughnessEdge,0.,1.);
 float bloom=smoothstep(.01,.16,(fill - ${level.toFixed(2)})*4.-radius*.39);
 outgoingLight=mix(vec3(1.,.945,.82)*max(.16,graphite),wash,bloom);
 outgoingLight*=mix(.23,1.,smoothstep(.05,.19,facing+grain*.04));
 ${
   level === 0.01
     ? `
 float trail=abs(page.x-.5*sin(page.y*.74));
 float shade=min(length((page-hero.xz)*vec2(.88,1.4)),length(page-dog.xz));
 outgoingLight=mix(outgoingLight,vec3(.78,.51,.25),bloom*(1.-smoothstep(.7,1.6,trail+roughnessEdge))*.75);
 outgoingLight*=mix(.33,1.,smoothstep(.01,.82,shade))*(.92+.08*sin(page.x*3.)*cos(page.y*2.4));
 `
     : ''
 }
 #include <opaque_fragment>`,
      )
  }
  mat.customProgramCacheKey = () => String(level)
  return mat
}
function Scene({
  world,
  wins,
  won,
  prompt,
  outfit,
  calm,
  preview,
  near,
}: Props) {
  const data = worlds[world]
  const fill = useMemo(
    () => ({
      value: preview ? 1 : 0,
      origin: new V(),
      hero: new V(),
      dog: new V(),
      wind: 0,
    }),
    [preview],
  )
  const hovered = useRef(false)
  const stage = useMemo(() => {
    const root = new T.Group()
    const mira = actor(root, false, outfit),
      pip = actor(root, true, outfit)
    mira.position.set(preview ? -0.44 : 0, 0, preview ? 0 : 4)
    pip.position.set(1, 0, preview ? 0 : 3)
    if (!preview) mira.rotation.y = Math.PI
    root.traverse((o) => {
      if (o instanceof T.Mesh && o.material.color)
        o.material = paint('#' + o.material.color.getHexString(), -0.5, fill)
    })
    const posts: T.Group[] = []
    const rays = new T.Group()
    if (!preview) {
      const mat = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        uniforms: { tint: fill },
        vertexShader:
          'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:
          'varying vec2 v;uniform float tint;void main(){float d=abs(v.x-.5);float a=1.-smoothstep(0.,.49-.25*v.y,d);gl_FragColor=vec4(1.,.82,.4,a*v.y*tint*.25);}',
      })
      for (let i = 0; i < 6; i++) {
        const ray = new T.Mesh(new T.PlaneGeometry(2 + (i % 3), 14), mat)
        ray.position.set(i * 3 - 7, 4, -4 - (i % 3))
        ray.rotation.z = -0.43
        rays.add(ray)
      }
      root.add(rays)
    }
    if (!preview) {
      const ground = new T.Mesh(
        new T.CircleGeometry(26, 50),
        paint(
          ['#46582c', '#72452b', '#1d6453', '#393459', '#19395b'][world],
          0.01,
          fill,
        ),
      )
      ground.rotation.x = -Math.PI / 2
      root.add(ground)
      const scatter = (
        geometry: T.BufferGeometry,
        color: string,
        level: number,
        n: number,
        place: (o: T.Object3D, i: number) => void,
      ) => {
        const mesh = new T.InstancedMesh(geometry, paint(color, level, fill), n)
        for (let i = 0; i < n; i++) {
          const o = new T.Object3D()
          place(o, i)
          o.updateMatrix()
          mesh.setMatrixAt(i, o.matrix)
        }
        root.add(mesh)
        return mesh
      }
      // Each page has its own skyline and a trail of illustrated landmarks.
      const trees = (o: T.Object3D, i: number) => {
        const d = 10 + (i % 9) * 1.4
        o.position.set(Math.cos(i * 2.4) * d, 2, Math.sin(i * 2.4) * d)
      }
      scatter(
        new T.CylinderGeometry(0.22, 0.56, 6, 7),
        '#774830',
        0.19,
        68,
        trees,
      )
      const canopy = [
        () => new T.IcosahedronGeometry(2.23, 1),
        () => new T.BoxGeometry(1.6, 6, 3),
        () => new T.ConeGeometry(2, 6, 8),
        () => new T.DodecahedronGeometry(2, 0),
        () => new T.OctahedronGeometry(2.4),
      ][world]()
      scatter(
        canopy,
        ['#37451e', '#7d3424', '#184836', '#2e2449', '#132846'][world],
        0.24,
        68,
        (o, i) => {
          trees(o, i)
          o.position.y = 5 + (i % 4)
          o.rotation.z = Math.sin(i) * 0.22
        },
      )
      if (world === 1) {
        for (let row = 0; row < 4; row++)
          scatter(
            new T.BoxGeometry(1.45, 0.17, 3.06),
            '#dda444',
            0.3,
            68,
            (o, i) => {
              trees(o, i)
              o.position.y = 3 + row * 1.3 + (i % 4)
            },
          )
      }
      if (world === 3 || world === 4) {
        const moon = new T.Mesh(
          new T.SphereGeometry(2.5),
          paint('#fff1a3', 0.54, fill),
        )
        moon.position.set(3, 6, -10)
        root.add(moon)
      }
      scatter(
        new T.ConeGeometry(0.12, 0.55, 4),
        data.ink,
        0.13,
        170,
        (o, i) => {
          o.position.set(Math.sin(i * 7) * 9, 0.2, Math.cos(i * 34) * 8)
          o.rotation.z = Math.cos(i) * 0.44
        },
      )
      scatter(
        new T.IcosahedronGeometry(0.14),
        world % 2 ? '#f39166' : '#ffdb52',
        0.36,
        67,
        (o, i) =>
          o.position.set(Math.sin(i * 7) * 9, 0.46, Math.cos(i * 34) * 8),
      )
      scatter(new T.IcosahedronGeometry(0.07), data.sky, 0.53, 115, (o, i) =>
        o.position.set(Math.sin(i * 34) * 9, 0.09, Math.cos(i * 9) * 10),
      )
      scatter(new T.SphereGeometry(0.16, 8, 6), '#ffdf84', 0.04, 21, (o, i) => {
        o.position.set(0.16 * (i % 2 ? 1 : -1), 0, 4 - i * 0.42)
        o.scale.y = 0.1
      })
      for (let i = 0; i < 5; i++) {
        const p = new T.Group()
        posts.push(p)
        root.add(p)
        p.position.set((i - 2) * 3, 0, Math.abs(i - 2) * 1.6 - 5)
        const stem = new T.Mesh(
          new T.CylinderGeometry(0.09, 0.12, 2),
          paint('#693f29', 0.08, fill),
        )
        stem.position.y = 1
        p.add(stem)
        const lantern = new T.Mesh(
          new T.CylinderGeometry(0.35, 0.31, 0.82, 6),
          paint('#ffbc37', 0.54, fill),
        )
        lantern.position.y = 2
        p.add(lantern)
        const roof = new T.Mesh(
          new T.ConeGeometry(0.58, 0.5, 6),
          paint('#a64324', 0.35, fill),
        )
        roof.position.y = 2.68
        p.add(roof)
        const hoop = new T.Mesh(
          new T.TorusGeometry(0.81, 0.034, 6, 40),
          paint('#cc8f29', 0.15, fill),
        )
        hoop.position.y = 2.2
        p.add(hoop)
        const light = new T.Mesh(
          new T.SphereGeometry(0.13, 12, 8),
          new T.MeshBasicMaterial({ color: '#ffc842' }),
        )
        light.position.y = 3.1
        p.add(light)
      }
    }
    const motes = new T.InstancedMesh(
      new T.IcosahedronGeometry(0.033),
      new T.MeshBasicMaterial({ color: '#ffde76' }),
      preview ? 0 : 120,
    )
    for (let i = 0; i < motes.count; i++)
      motes.setMatrixAt(
        i,
        new T.Matrix4().makeTranslation(
          Math.sin(i * 32) * 9,
          1 + Math.cos(i * 12) * 1.4,
          Math.sin(i * 23) * 8,
        ),
      )
    root.add(motes)
    return {
      root,
      mira,
      pip,
      posts,
      motes,
      rays,
      decor: preview ? null : scenery(root, world, fill, posts),
    }
  }, [world, outfit, preview])
  useEffect(
    () => () => {
      stage.decor?.dispose()
      stage.root.traverse((obj) => {
        if (obj instanceof T.Mesh) {
          obj.material.dispose()
          obj.geometry.dispose()
          if (obj instanceof T.InstancedMesh) obj.dispose()
        }
      })
    },
    [stage],
  )
  const state = useRef({
    time: 0,
    frames: 0,
    last: -2,
    dog: false,
    stay: false,
    jump: 0,
    flip: false,
    slow: false,
    walk: 0,
  })
  useEffect(() => {
    const s = state.current
    function press(e: KeyboardEvent) {
      if (e.repeat || preview || document.querySelector('dialog[open]')) return
      const k = e.key.toLowerCase()
      if (k === 'q') s.dog = !s.dog
      if (k === 'v' || k === 'g') s.stay = k === 'v'
      if ([' ', 'f', 'r'].includes(k) && !s.jump) {
        s.jump = 0.001
        s.flip = k === 'f'
      }
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [preview])
  const sky = useMemo(() => new T.Color(data.sky), [data])
  useFrame(({ camera, scene, setDpr }, delta) => {
    const { mira, pip, posts } = stage,
      s = state.current
    const dt = Math.min(0.15, delta)
    s.time += dt
    if (++s.frames === 12 && s.time > 0.65) {
      setDpr(0.75)
      s.slow = true
      stage.motes.count = Math.min(28, stage.motes.count)
    }
    if (fill.value === 0 || fill.value === 0.5)
      fill.origin.copy(s.dog ? pip.position : mira.position)
    fill.hero.copy(mira.position)
    fill.dog.copy(pip.position)
    fill.wind = calm ? 0 : s.time
    stage.rays.visible = !s.slow
    stage.decor?.update(calm ? 0 : s.time, s.slow)
    if (scene.fog)
      (scene.fog as T.Fog).color.set('#f4eee3').lerp(sky, fill.value * 0.78)
    fill.value = calm || preview ? 1 : Math.min(1, fill.value + dt * 0.36)
    const value = preview ? 1 : Math.min(1, wins / 2)
    fill.value = Math.min(value, fill.value)
    if (!preview)
      (scene.background as T.Color)
        .set('#eee7db')
        .lerp(sky, Math.max(0, fill.value * 3 - 2))
    const time = calm ? 0 : s.time
    stage.motes.visible = wins >= 1
    stage.motes.position.y = Math.sin(time) * 0.45
    stage.motes.rotation.y = time * 0.04
    if (preview) {
      camera.position.set(0.3, 1.18, 5)
      camera.lookAt(0.3, 1, 0)
      ;[mira, pip].forEach((o, i) => {
        o.rotation.y = (i ? -0.45 : 0.28) + input.yaw
        o.userData.animate(time * (i && hovered.current ? 2 : 1), 0, 0, '', 0)
      })
      return
    }
    const active = s.dog ? pip : mira,
      friend = s.dog ? mira : pip
    const key = (k: string) => Number(input.keys.has(k))
    input.yaw += dt * 1.6 * (key('arrowleft') - key('arrowright'))
    const yaw = input.yaw
    const dir = new V(
      key('d') - key('a') + input.x,
      0,
      key('s') - key('w') + input.z,
    )
      .clampLength(0, 1)
      .applyAxisAngle(new V(0, 1, 0), yaw)
    const speed = key('x') ? 0 : dir.length()
    const pos = active.position
    if (speed) {
      pos.addScaledVector(dir, dt * (key('shift') ? 6 : 3))
      active.rotation.y = Math.atan2(dir.x, dir.z)
      s.walk += dt * 9
    }
    for (const post of posts) {
      const dx = pos.x - post.position.x,
        dz = pos.z - post.position.z,
        d = Math.hypot(dx, dz)
      if (d > 0 && d < 0.49) {
        pos.x += dx * (0.49 / d - 1)
        pos.z += dz * (0.49 / d - 1)
      }
    }
    pos.x = T.MathUtils.clamp(pos.x, -8, 8)
    pos.z = T.MathUtils.clamp(pos.z, -7, 7)
    if (s.jump) {
      s.jump += dt * 1.4
      if (s.jump >= 1) s.jump = 0
    }
    pos.y = Math.sin(s.jump * Math.PI) * 1.25
    active.userData.animate(
      time,
      s.walk,
      speed,
      s.flip && s.jump ? 'flip' : key('c') ? 'crouch' : key('b') ? 'dance' : '',
      s.jump,
    )
    if (!s.stay) {
      const lead = new V(1.25, 0, speed ? 0.65 : -1.5)
        .applyAxisAngle(new V(0, 1, 0), yaw)
        .add(pos)
      lead.y = 0
      if (!speed && !s.dog) {
        const waiting = posts.filter((_, i) => !won.includes(world * 5 + i))
        const goal = (waiting.length ? waiting : posts).reduce((a, b) =>
          a.position.distanceTo(pos) < b.position.distanceTo(pos) ? a : b,
        )
        const toward = goal.position.clone().sub(pos).clampLength(0, 2.3)
        lead.copy(pos).add(toward)
        lead.x += 0.88 * Math.cos(yaw)
        lead.z -= 0.88 * Math.sin(yaw)
        lead.y = 0
      }
      friend.position.lerp(lead, 1 - Math.exp(-5 * dt))
      friend.rotation.y = Math.PI + yaw
    }
    friend.userData.animate(time, s.walk, s.stay ? 0 : speed, '', 0)
    const closest = posts.findIndex((p) => p.position.distanceTo(pos) < 1.8)
    if (closest !== s.last) {
      s.last = closest
      near?.(closest)
    }
    posts.forEach((p, i) => {
      const complete = won.includes(world * 5 + i)
      ;(
        p.children[4] as T.Mesh<T.SphereGeometry, T.MeshBasicMaterial>
      ).material.color.set(complete ? '#71fce8' : '#ffc842')
      p.children[1].rotation.y = time
      p.children[1].scale.setScalar(i === closest ? 1.12 : 1)
      p.children[4].scale.setScalar(
        i === closest ? 1.6 + 0.2 * Math.sin(time * 7) : 0.74,
      )
    })
    const opening = calm ? 0 : Math.max(0, 1 - s.time / 2) ** 2
    const target = new V(pos.x, 1, pos.z)
    const offset = (x: number, y: number, z: number) =>
      new V(x, y, z).applyAxisAngle(new V(0, 1, 0), yaw).add(target)
    const desired = offset(
      0.96,
      2 + opening * 7,
      5 + opening * 4 + (speed ? 0 : 1) + (closest < 0 ? 0 : 1),
    )
    desired.x = T.MathUtils.clamp(desired.x, -9, 9)
    desired.z = T.MathUtils.clamp(desired.z, -9, 9)
    camera.position.lerp(desired, s.frames === 1 ? 1 : 1 - Math.exp(-6 * dt))
    camera.lookAt(offset(0.38, 0, -2.2))
    if (prompt.current && closest >= 0) {
      camera.updateMatrixWorld()
      const q = posts[closest].position.clone()
      q.y = 2.9
      q.project(camera)
      prompt.current.style.setProperty('--px', 50 * (1 + q.x) + '%')
      prompt.current.style.setProperty('--py', 50 * (1 - q.y) + '%')
    }
  })
  return (
    <>
      <hemisphereLight intensity={2} />
      <directionalLight position={[4, 8, 3]} intensity={2} />
      <primitive
        object={stage.root}
        onPointerOver={
          preview
            ? (e: any) => {
                let o = e.object
                while (o && o !== stage.pip) o = o.parent
                hovered.current = !!o
              }
            : undefined
        }
        onPointerOut={preview ? () => (hovered.current = false) : undefined}
      />
    </>
  )
}
export default function Walk(props: Props) {
  const [hidden, hide] = useState(document.hidden)
  useEffect(() => {
    const change = () => {
      hide(document.hidden)
      clear()
    }
    document.addEventListener('visibilitychange', change)
    window.addEventListener('blur', clear)
    return () => {
      clear()
      document.removeEventListener('visibilitychange', change)
      window.removeEventListener('blur', clear)
    }
  }, [])
  return (
    <Canvas
      dpr={[1, 1.5]}
      gl={{ antialias: false }}
      frameloop={hidden || props.paused ? 'never' : 'always'}
      camera={{ fov: props.preview ? 31 : 53 }}
      onCreated={({ gl }) =>
        gl.domElement.addEventListener('webglcontextlost', props.fallback)
      }
    >
      {!props.preview && (
        <>
          <color attach="background" args={['#eee7db']} />
          <fog attach="fog" args={['#eee7db', 8, 27]} />
        </>
      )}
      <Scene {...props} />
    </Canvas>
  )
}
