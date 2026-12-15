import { useState } from 'react'
import { range, type GameProps } from './common'
export default function Moon({ id, n, win, mistake, note, help }: GameProps) {
  const [pattern] = useState(() =>
    range(n * n).map((i) => !i || Math.random() < 0.45),
  )
  const [marks, add] = useState<number[]>([])
  const [owl, fly] = useState(() => Math.floor(Math.random() * 12)),
    [score, step] = useState(0)
  const [square, move] = useState(0)
  if (id === 16)
    return (
      <div
        className="tiles lake"
        style={{ gridTemplateColumns: 'repeat(' + n * 2 + ',1fr)' }}
      >
        {range(n * n * 2).map((i) => {
          const x = i % (2 * n),
            left = x < n,
            k = Math.floor(i / (n * 2)) * n + (left ? x : 2 * n - 1 - x),
            on = left ? pattern[k] : marks.includes(k)
          return (
            <button
              key={i}
              disabled={left || on}
              className={on || (help && pattern[k]) ? 'shine' : ''}
              style={{ marginLeft: x === n ? 4 : 0 }}
              aria-label={
                'Row ' +
                (1 + Math.floor(k / n)) +
                ' tile ' +
                (1 + x) +
                (on ? ' lit' : '')
              }
              onClick={() => {
                if (!pattern[k]) return mistake()
                note(520)
                add([...marks, k])
                if (marks.length + 1 === pattern.filter(Boolean).length) win()
              }}
            >
              {on ? '✦' : '·'}
            </button>
          )
        })}
      </div>
    )
  if (id === 17)
    return (
      <>
        <p>
          {score} / {n}
        </p>
        <div className="tiles owl">
          {range(12).map((i) => (
            <button
              key={i}
              aria-label={i === owl ? 'Owl' : 'Leaves'}
              className={help && i === owl ? 'shine' : ''}
              onClick={() => {
                if (i !== owl) return mistake()
                note(380 + score * 40)
                if (score + 1 === n) return win()
                step(score + 1)
                fly((owl + 1 + Math.floor(Math.random() * 11)) % 12)
              }}
            >
              {i === owl ? '◉◉' : '❧'}
            </button>
          ))}
        </div>
      </>
    )
  return (
    <div
      className="tiles"
      style={{ gridTemplateColumns: 'repeat(' + n + ',1fr)' }}
    >
      {range(n * n).map((i) => {
        const dx = (i % n) - (square % n),
          dy = Math.floor(i / n) - Math.floor(square / n),
          ok = dx * dx + dy * dy === 5
        return (
          <button
            key={i}
            disabled={!ok}
            aria-label={'Square ' + (i + 1) + (i === n * n - 1 ? ' star' : '')}
            className={ok ? 'shine' : ''}
            onClick={() => {
              move(i)
              note(280 + i * 15)
              if (i === n * n - 1) win()
            }}
          >
            {square === i ? '●' : i === n * n - 1 ? '★' : '·'}
          </button>
        )
      })}
    </div>
  )
}
