import React, { useState, useRef } from 'react'
const path = [
  [160, 99],
  [115, 48],
  [53, 31],
  [27, 63],
  [44, 108],
  [95, 128],
  [58, 151],
  [69, 190],
  [119, 181],
  [160, 135],
  [201, 181],
  [251, 190],
  [262, 151],
  [225, 128],
  [276, 108],
  [293, 63],
  [267, 31],
  [205, 48],
  [160, 99],
]
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
export function Trace({ win }) {
  const [n, set] = useState(0),
    held = useRef(false),
    [hint, msg] = useState(
      'Follow the gold dots. Trace, tap or focus the wing and press Enter for each dot.',
    )
  function trace(e) {
    const box = e.currentTarget.getBoundingClientRect(),
      p = [
        ((e.clientX - box.left) * 320) / box.width,
        ((e.clientY - box.top) * 220) / box.height,
      ]
    if (e.type === 'pointerdown') {
      e.currentTarget.setPointerCapture(e.pointerId)
      held.current = true
    }
    if (!held.current || n >= path.length) return
    if (dist(p, path[n]) < 17) {
      set(n + 1)
      msg('Follow the next gold dot.')
      if (n === path.length - 1) {
        held.current = false
        win()
      }
    } else if (n) {
      const a = path[n - 1],
        b = path[n],
        u = Math.max(
          0,
          Math.min(
            1,
            ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) /
              dist(a, b) ** 2,
          ),
        )
      if (dist(p, [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1])]) > 23) {
        held.current = false
        msg('Resume at the gold dot. Stay close to the line.')
      }
    }
  }
  return (
    <>
      <p>{hint}</p>
      <svg
        className="trace"
        tabIndex={0}
        aria-label="Trace the golden dots with Enter"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.repeat && n < path.length) {
            e.preventDefault()
            set(n + 1)
            if (n === path.length - 1) win()
          }
        }}
        viewBox="0 0 320 220"
        onPointerDown={trace}
        onPointerMove={trace}
        onPointerUp={() => (held.current = false)}
        onPointerCancel={() => (held.current = false)}
      >
        <path
          d="M160 144 Q172 107 144 76 M160 109 Q164 89 176 76"
          stroke="#ffdb86"
          strokeWidth="3"
          fill="none"
        />
        <polyline
          points={path.join(' ')}
          fill="none"
          stroke="#fff4cb77"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <polyline
          points={path.slice(0, n).join(' ')}
          fill="none"
          stroke="#ffbd51"
          strokeWidth="4"
        />
        {path.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === n ? 8 : 3}
            fill={i === n ? '#ffbf43' : i < n ? '#ffeb90' : '#fff8da88'}
          />
        ))}
      </svg>
    </>
  )
}

function Library({ win }) {
  const books = ['Rain', 'Sun', 'Seed', 'Leaf', 'Bloom']
  const [stack, place] = useState([]),
    [note, msg] = useState('')
  function add(i) {
    const next = [...stack, i]
    if (next.length === 5) {
      if (next.join('') === '20134') win()
      else {
        msg('The shelf slid back. Check which books must touch.')
        place([])
      }
    } else {
      place(next)
      msg('')
    }
  }
  return (
    <>
      <p>
        Seed comes first. Sun sits immediately before Leaf. Rain falls before
        Sun. Bloom is last.
      </p>
      <div className="shelf">
        {books.map((name, i) => (
          <button
            key={name}
            style={{
              background: [
                '#2a6573',
                '#af7021',
                '#714634',
                '#467555',
                '#963956',
              ][i],
            }}
            disabled={stack.includes(i)}
            onClick={() => add(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <p>
        {note ||
          stack.map((i) => books[i]).join(' · ') ||
          'Select the five books in order.'}
      </p>
      <button onClick={() => place([])}>Reset shelf</button>
    </>
  )
}
function Rhythm({ win, tone }) {
  const beats = [0, 1, 2, 1, 0, 2, 2, 1, 0, 1, 2, 0],
    clock = useRef(null),
    hit = useRef(new Set()),
    [time, tick] = useState(-1),
    [hint, msg] = useState(
      'Land 9 of 12 notes. Tap a lane when a light crosses the line.',
    )
  const at = (i) => 2000 + i * 660
  function tap(k) {
    if (!clock.current) return
    const t = performance.now() - clock.current,
      i = Math.round((t - 2000) / 660)
    if (
      i < 0 ||
      i >= beats.length ||
      Math.abs(t - at(i)) > 185 ||
      hit.current.has(i)
    )
      return
    hit.current.add(i)
    if (k === beats[i]) {
      hit.current.score++
      tone([523, 659, 784][k])
      msg('In tune!')
    } else msg('Wrong lane')
  }
  React.useEffect(() => {
    let id,
      prev = -1
    function frame() {
      if (clock.current) {
        const t = performance.now() - clock.current,
          i = Math.floor((t - 2000) / 660)
        if (i >= 0 && i !== prev && i < 12) {
          tone([262, 330, 392][beats[i]], 0.3)
          prev = i
        }
        tick(t)
        if (t > at(11) + 400) {
          clock.current = null
          prev = -1
          if (hit.current.score >= 9) {
            win()
            return
          }
          msg('Try again. Watch the line and tap in time.')
        }
      }
      id = requestAnimationFrame(frame)
    }
    function key(e) {
      const k = ['a', 's', 'd'].indexOf(e.key.toLowerCase())
      if (k >= 0 && !e.repeat) tap(k)
    }
    frame()
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(id)
      window.removeEventListener('keydown', key)
    }
  }, [])
  return (
    <>
      <p>{hint}</p>
      <div className="track">
        {beats.map(
          (k, i) =>
            !hit.current.has(i) && (
              <i
                key={i}
                style={{
                  left: ((k + 0.5) * 100) / 3 + '%',
                  top: 80 + (time - at(i)) * 0.05 + '%',
                }}
              />
            ),
        )}
      </div>
      <div className="lanes">
        {['A', 'S', 'D'].map((k, i) => (
          <button key={k} onPointerDown={() => tap(i)}>
            {k}
          </button>
        ))}
      </div>
      <p>{hit.current.score || 0} / 12</p>
      {!clock.current && (
        <button
          className="gold"
          onClick={() => {
            hit.current.clear()
            hit.current.score = 0
            clock.current = performance.now()
            tick(0)
            msg('Listen for the beat.')
          }}
        >
          Start music
        </button>
      )}
    </>
  )
}
function Mystery({ win }) {
  const places = ['Window', 'Desk', 'Lantern'],
    [clues, mark] = useState([]),
    [note, msg] = useState(
      'Who carried off the missing page? Inspect all three places.',
    )
  const evidence = [
    'A trail of blue wax leads outside.',
    'The visitor left a feather in wet ink.',
    'The shadow had no ear tufts.',
  ]
  const suspects = [
    'Owl · blue · feathered · tufted',
    'Wren · red · feathered · smooth',
    'Jay · blue · feathered · smooth',
    'Fox · blue · furry · smooth',
  ]
  return (
    <>
      <p>{note}</p>
      {places.map((p, i) => (
        <button
          className="row"
          disabled={clues.includes(i)}
          key={p}
          onClick={() => mark([...clues, i])}
        >
          {clues.includes(i) ? evidence[i] : 'Inspect ' + p}
        </button>
      ))}
      {clues.length === 3 &&
        suspects.map((name, i) => (
          <button
            className="row"
            key={name}
            onClick={() =>
              i === 2
                ? win()
                : msg(
                    'One clue contradicts that choice. Read the evidence again.',
                  )
            }
          >
            {name}
          </button>
        ))}
    </>
  )
}
const maps = [
  ['..#...', '.#..#.', '...#..', '#.#..#', '..#...', '....#.'],
  ['......', '#.....', '#.#.##', '....#.', '.##...', '......'],
]
function Grid({ win, pair }) {
  const map = maps[+pair],
    init = () => ({ a: 0, b: 5, pups: [5, 18 + 1, 35], steps: 0 })
  const [state, set] = useState(init),
    { a, b, pups, steps } = state
  const limit = pair ? 16 : 22
  function move(d) {
    if (steps >= limit) return
    function step(x, dx) {
      const n = x + dx
      if (
        Math.abs((n % 6) - (x % 6)) > 1 ||
        n < 0 ||
        n > 35 ||
        map[Math.floor(n / 6)][n % 6] === '#'
      )
        return x
      return n
    }
    const x = step(a, d),
      y = pair ? step(b, Math.abs(d) === 1 ? -d : d) : b
    if (x === a && y === b) return
    const left = pups.filter((p) => p !== x)
    if (
      pair ? (x === 32 && y === 33) || (x === 33 && y === 32) : !left.length
    ) {
      win()
      return
    }
    set({ a: x, b: y, pups: left, steps: steps + 1 })
  }
  React.useEffect(() => {
    function key(e) {
      const d = { ArrowUp: -6, ArrowDown: 6, ArrowLeft: -1, ArrowRight: 1 }[
        e.key
      ]
      if (d) {
        e.preventDefault()
        move(d)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <>
      <p>
        {pair
          ? 'Guide both friends onto the hearts. Pip mirrors left and right. Use walls to split their paths.'
          : 'Reach all three puppies before the trail fades. Use the arrow keys or buttons.'}
      </p>
      <div className="grid">
        {Array.from({ length: 36 }, (_, i) => (
          <div
            className={map[Math.floor(i / 6)][i % 6] === '#' ? 'rock' : ''}
            key={i}
          >
            {i === a && pair && i === b
              ? 'MP'
              : i === a
                ? pair
                  ? 'M'
                  : '🐕'
                : pair
                  ? i === b
                    ? 'P'
                    : [32, 33].includes(i)
                      ? '♥'
                      : ''
                  : pups.includes(i)
                    ? '🐶'
                    : ''}
          </div>
        ))}
      </div>
      <div className="dirs">
        {[-1, -6, 6, 1].map((d, i) => (
          <button key={d} onClick={() => move(d)}>
            {'←↑↓→'[i]}
          </button>
        ))}
      </div>
      {limit - steps} moves left{' '}
      <button onClick={() => set(init())}>Restart</button>
    </>
  )
}
export function Puzzle({ index, ...props }) {
  const Component = [Trace, Library, Rhythm, Mystery, Grid, Grid][index]
  return <Component {...props} pair={index === 5} />
}
