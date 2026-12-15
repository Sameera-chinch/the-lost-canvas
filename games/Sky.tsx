import { useState } from 'react'
import { mix, range, type GameProps } from './common'
function toggle(a: boolean[], i: number) {
  return a.map((v, j) => (Math.abs(i - j) <= 1 ? !v : v))
}
export default function Sky({ id, n, win, mistake, note, help }: GameProps) {
  const [suns, change] = useState(() =>
    range(n)
      .filter((i) => i % 3 === 0)
      .reduce(
        toggle,
        range(n).map(() => true),
      ),
  )
  const [sequence] = useState(() =>
    range(n).map(() => Math.floor(Math.random() * 6) + 1),
  )
  const [stars] = useState(() =>
    mix(range(n)).map((v, i) => [
      12 + (v % 3) * 38,
      12 + Math.floor(v / 3) * 37 + Math.sin(i * 30) * 6,
    ]),
  )
  const [score, step] = useState(0)
  function hit() {
    note(300 + score * 65)
    if (score === n - 1) win()
    else step(score + 1)
  }
  if (id === 21)
    return (
      <>
        <div className="row suns">
          {suns.map((v, i) => (
            <button
              key={i}
              aria-pressed={v}
              aria-label={'Sun ' + (i + 1)}
              onClick={() => {
                const next = toggle(suns, i)
                change(next)
                note(280 + i * 55)
                if (next.every(Boolean)) win()
              }}
            >
              {v ? '☀' : '☾'}
            </button>
          ))}
        </div>
        <button
          onClick={() =>
            change(
              range(n)
                .filter((i) => i % 3 === 0)
                .reduce(
                  toggle,
                  range(n).map(() => true),
                ),
            )
          }
        >
          Reset the sky
        </button>
      </>
    )
  if (id === 22)
    return (
      <>
        <p className="word">{'✦'.repeat(sequence[score])}</p>
        <div className="tiles">
          {range(6).map((i) => (
            <button
              key={i}
              className={help && sequence[score] === i + 1 ? 'shine' : ''}
              onClick={() => (sequence[score] === i + 1 ? hit() : mistake())}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </>
    )
  return (
    <div className="constellation">
      <svg viewBox="0 0 100 100">
        <polyline
          points={stars.map((p) => p.join(',')).join(' ')}
          stroke="#adbbc2"
          fill="none"
          strokeDasharray="1 2"
        />
        <polyline
          points={stars
            .slice(0, score)
            .map((p) => p.join(','))
            .join(' ')}
          stroke="#ffdf85"
          fill="none"
        />
      </svg>
      {stars.map(([x, y], i) => (
        <button
          key={i}
          aria-label={'Star ' + (i + 1)}
          disabled={i < score}
          style={{ left: x + '%', top: y + '%' }}
          className={i === score ? 'shine' : ''}
          onClick={() => (score === i ? hit() : mistake())}
        >
          ✦
        </button>
      ))}
    </div>
  )
}
