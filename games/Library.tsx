import { useState } from 'react'
import { mix, range, type GameProps } from './common'
import { whispers } from '../story'
export default function Library({
  id,
  n,
  win,
  mistake,
  help,
  note,
}: GameProps) {
  const word = whispers[n / 2 - 2]
  const [order, sort] = useState(() => {
    const a = mix(range(n))
    return a.every((v, i) => v === i) ? a.reverse() : a
  })
  const [selected, select] = useState(-1),
    [taken, take] = useState<number[]>([])
  const [ink, rotate] = useState(() =>
    range(n * n).map((i) => i === 0 || Math.random() < 0.5),
  )
  if (id === 6)
    return (
      <div className="books">
        {order.map((v, i) => (
          <button
            key={v}
            aria-pressed={selected === i}
            style={{
              height: 102 + v * 6,
              background: ['#a35332', '#19473e', '#394765', '#782e4a'][v % 4],
            }}
            onClick={() => {
              note(260 + v * 40)
              if (selected < 0) return select(i)
              const next = order.slice()
              next[i] = order[selected]
              next[selected] = v
              sort(next)
              select(-1)
              if (next.every((x, k) => x === k)) win()
            }}
          >
            {String.fromCharCode(65 + v)}
          </button>
        ))}
      </div>
    )
  if (id === 7)
    return (
      <>
        <div className="word">
          <strong>{word.slice(0, taken.length)}</strong>
          {word.slice(taken.length)}
        </div>
        <div className="tiles">
          {order.map((k, i) => (
            <button
              key={i}
              className={help && word[k] === word[taken.length] ? 'shine' : ''}
              disabled={taken.includes(i)}
              onClick={() => {
                if (word[k] !== word[taken.length]) return mistake()
                note(400 + taken.length * 60)
                take([...taken, i])
                if (taken.length === n - 1) win()
              }}
            >
              {word[k]}
            </button>
          ))}
        </div>
      </>
    )
  return (
    <div
      className="tiles flows"
      style={{ gridTemplateColumns: 'repeat(' + n + ',1fr)' }}
    >
      {ink.map((v, i) => (
        <button
          key={i}
          aria-label={'Stroke ' + (i + 1) + (v ? ' vertical' : ' horizontal')}
          className={v ? '' : 'shine'}
          onClick={() => {
            const next = ink.slice()
            next[i] = !v
            rotate(next)
            note(500)
            if (!next.some(Boolean)) win()
          }}
        >
          {v ? '│' : '─'}
        </button>
      ))}
    </div>
  )
}
