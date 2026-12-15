import React, { useState, useRef, useEffect } from 'react'
import { sites, W, H, landscape, route } from './country'
import { worlds } from './story'

export function Roam({ save, patch, open, visit, start, calm, gift }: any) {
  const stage = save.readLetters
  const [near, setNear] = useState(-1),
    [map, zoom] = useState(false),
    [hint, tell] = useState(false)
  const area = useRef<HTMLDivElement>(null),
    scene = useRef<HTMLDivElement>(null),
    hero = useRef<HTMLDivElement>(null),
    paper = useRef<HTMLCanvasElement>(null)
  const position = useRef({ x: save.campX, y: save.campY })
  const dest = useRef<{ x: number; y: number }[]>([])
  const target = sites[stage]
  const here = sites[near]
  const [direction, point] = useState('')
  useEffect(() => {
    landscape(paper.current!)
  }, [])
  useEffect(() => {
    const el = area.current!,
      layer = scene.current!,
      avatar = hero.current!
    let { x, y } = position.current
    let t = performance.now(),
      id = 0,
      last = -1,
      wasMoving = false
    const keys = new Set<string>()
    function down(e: KeyboardEvent) {
      if (
        [
          'ArrowUp',
          'ArrowDown',
          'ArrowRight',
          'ArrowLeft',
          'a',
          'd',
          's',
          'w',
          'Shift',
        ].includes(e.key)
      ) {
        e.preventDefault()
        keys.add(e.key)
        dest.current = []
      }
    }
    function up(e: KeyboardEvent) {
      keys.delete(e.key)
    }
    function stop() {
      keys.clear()
      dest.current = []
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', stop)
    const held = (a: string, b: string) => Number(keys.has(a) || keys.has(b))
    function frame(now: number) {
      const dt = Math.min(0.05, (now - t) / 1000)
      t = now
      const aim = dest.current[0]
      const dx = aim
          ? aim.x - x
          : held('ArrowRight', 'd') - held('ArrowLeft', 'a'),
        dy = aim ? aim.y - y : held('ArrowDown', 's') - held('ArrowUp', 'w')
      const len = Math.hypot(dx, dy),
        step = dt * (keys.has('Shift') || aim ? 470 : 270)
      if (len) {
        const speed = aim ? Math.min(1, step / len) : step / len
        x = Math.min(W - 20, Math.max(20, x + dx * speed))
        y = Math.min(H - 20, Math.max(20, y + dy * speed))
        if (aim && len <= step) dest.current.shift()
      }
      if (aim && !len) dest.current.shift()
      position.current = { x, y }
      if (wasMoving && !len) patch({ campX: x, campY: y })
      wasMoving = !!len
      const width = el.clientWidth,
        height = el.clientHeight
      const scale = map
        ? Math.min(width / W, height / H)
        : Math.min(1, width / 490, height / 410)
      const offset = (p: number, view: number, size: number) =>
        map
          ? (view - size * scale) / 2
          : Math.min(0, Math.max(view - size * scale, view / 2 - p * scale))
      layer.style.transform =
        'translate(' +
        offset(x, width, W) +
        'px,' +
        offset(y, height, H) +
        'px) scale(' +
        scale +
        ')'
      avatar.style.transform =
        'translate(' +
        x +
        'px,' +
        y +
        'px) scale(' +
        (map ? Math.min(3, 1 / scale) : 1) +
        ')'
      avatar.classList.toggle('moving', !!len && !calm)
      const closest = sites.findIndex((p) => Math.hypot(p.x - x, p.y - y) < 115)
      if (closest !== last) {
        setNear(closest)
        last = closest
      }
      if (stage < 8) {
        const a = target.x - x,
          b = target.y - y
        point(
          Math.hypot(a, b) < 115
            ? 'Here'
            : ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE'][
                (Math.round((Math.atan2(b, a) * 4) / Math.PI) + 8) % 8
              ] +
                ' · ' +
                Math.ceil(Math.hypot(a, b) / 10) +
                ' m',
        )
      }
      id = requestAnimationFrame(frame)
    }
    frame(t)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', stop)
      position.current = { x, y }
      patch({ campX: x, campY: y })
    }
  }, [map])
  function travel(x: number, y: number) {
    dest.current = route(position.current, { x, y })
    zoom(false)
  }
  const current = near === stage && stage < 8
  return (
    <div className="roam">
      <header>
        <button onClick={() => zoom(!map)}>{map ? 'Walk' : 'Atlas'}</button>
        <button onClick={() => open('Worlds')}>Worlds</button>
        <button onClick={() => open('Letters')}>Letters · {stage}/8</button>
      </header>
      <div
        ref={area}
        className={'vista' + (map ? ' overview' : '')}
        onClick={(e) => {
          const box = scene.current!.getBoundingClientRect()
          const x = ((e.clientX - box.left) * W) / box.width,
            y = ((e.clientY - box.top) * H) / box.height
          if (x < 0 || y < 0 || x > W || y > H) return
          const p = sites.find((p) => Math.hypot(p.x - x, p.y - y - 55) < 115)
          travel(p?.x ?? x, p?.y ?? y)
        }}
      >
        <div
          ref={scene}
          className="countryside"
          style={{ width: W, height: H }}
        >
          <canvas ref={paper} width={W} height={H} />
          {sites.map(({ x, y, name }, i) => (
            <span key={name} style={{ left: x, top: y + 53 }}>
              {i < stage ? '✓ ' : ''}
              {name}
            </span>
          ))}
          <div ref={hero} className="travellers">
            <svg width="108" height="82" viewBox="0 0 108 82">
              <ellipse cx="53" cy="73" rx="47" ry="8" fill="#17342d66" />
              <g stroke="#462b23" strokeWidth="3" strokeLinecap="round">
                <path d="M26 57v15m15-15v15" strokeWidth="7" />
                <path
                  d="M21 33Q33 25 45 33L55 62Q36 69 12 62Z"
                  fill={save.style.dress}
                />
                <circle cx="33" cy="23" r="18" fill={save.style.skin} />
                <path
                  d="M15 25Q9 3 33 3Q57 3 51 27L35 14Q26 24 15 25"
                  fill={save.style.hair}
                />
                <path
                  d="M15 10L7 4V17L15 10L24 4V17Z"
                  fill={save.style.ribbon}
                  strokeWidth="1"
                />
                <path d="M29 27v1m11-1v1M69 57Q55 62 60 50" fill="none" />
                <rect
                  x="67"
                  y="51"
                  rx="10"
                  width="27"
                  height="21"
                  fill={save.style.coat}
                />
                <path
                  d="M74 59h18"
                  stroke={save.style.collar}
                  strokeWidth="5"
                />
                <circle cx="84" cy="48" r="14" fill="#ffe1a0" />
                <path
                  d="M75 37Q60 39 68 55ZM94 37Q106 41 100 54Z"
                  fill={save.style.coat}
                />
                <path d="M81 46v1m9-1v1m-6 6h3" />
              </g>
            </svg>
          </div>
        </div>
      </div>
      {map && (
        <div className="gazette">
          {sites
            .slice()
            .sort((a, b) => a.y - b.y)
            .map((p) => (
              <button key={p.name} onClick={() => travel(p.x, p.y)}>
                {p.name}
              </button>
            ))}
        </div>
      )}
      <footer>
        <small>
          {here?.name || 'On the road'} ·{' '}
          {stage < 8 ? 'Clue 0' + (stage + 1) : 'Eight letters read'}
        </small>
        <p aria-live="polite">
          {stage === 8
            ? 'Pip has one last surprise for you.'
            : hint
              ? target.name + ' · ' + direction
              : target.clue}
        </p>
        {stage < 8 && (
          <button onClick={() => tell(!hint)}>{hint ? 'Clue' : 'Hint'}</button>
        )}
        {current || (near >= 0 && near < stage) ? (
          <button className="gold" onClick={() => visit(near)}>
            {current
              ? save.solved === stage
                ? 'Open envelope'
                : 'Investigate'
              : 'Replay puzzle'}
          </button>
        ) : null}
        {near >= 0 && near < 5 && (
          <button className="district" onClick={() => start(near)}>
            {worlds[near].name} · Games
          </button>
        )}
        {[6, 7, 8, 9].includes(near) && (
          <button
            onClick={() =>
              visit(near === 6 ? 12 : near === 7 ? 11 : near === 8 ? 10 : 13)
            }
          >
            {['Music', 'Tree', 'Photos', 'Dig'][near - 6]}
          </button>
        )}
        {stage === 8 && (
          <button
            className="gold"
            onClick={() => open(gift ? 'Trail' : 'Lock')}
          >
            Follow Pip
          </button>
        )}
        {near < 0 || near === 10 ? (
          <div>Tap to walk · Arrow keys · Atlas for long journeys</div>
        ) : near > stage && near < 8 ? (
          <div>The seal is still cold. Follow the clue first.</div>
        ) : null}
      </footer>
    </div>
  )
}
