import { useState } from 'react'
import { mix, range, type GameProps } from './common'
const tones = [262, 294, 330, 392, 440, 494, 523, 587],
  marks = ['♪', '♬', '♫', '♭']
export default function Grove({ id, n, win, mistake, note, help }: GameProps) {
  const [steps, step] = useState(0),
    [first, select] = useState(-1)
  const [song] = useState(() =>
    range(n).map(() => Math.floor(Math.random() * 4)),
  )
  const [bells] = useState(() => mix(range(n)))
  function advance() {
    if (steps === n - 1) win()
    else step(steps + 1)
  }
  if (id === 11) {
    const chord = 4 + ((steps * 3 + song[steps]) % 7)
    return (
      <>
        <p className="word">
          {first < 0 ? '?' : first} + ? = {chord}
        </p>
        <div className="tiles">
          {range(6).map((i) => (
            <button
              key={i}
              disabled={i + 1 === first}
              className={help && first + i + 1 === chord ? 'shine' : ''}
              onClick={() => {
                note(tones[i])
                if (first < 0) return select(i + 1)
                if (first + i + 1 === chord) advance()
                else mistake()
                select(-1)
              }}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <button onClick={() => select(-1)}>Clear chord</button>
      </>
    )
  }
  if (id === 12)
    return (
      <>
        <div className="word">
          {song.map((v, i) => (
            <span
              key={i}
              className={i === steps ? 'current' : i < steps ? 'done' : ''}
            >
              {marks[v]}
            </span>
          ))}
        </div>
        <div className="keys">
          {marks.map((m, i) => (
            <button
              key={m}
              onClick={() => {
                note(tones[i])
                if (song[steps] === i) advance()
                else mistake()
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </>
    )
  return (
    <div className="bells">
      {bells.map((v) => (
        <button
          key={v}
          aria-label={'Bell ' + (v + 1)}
          disabled={steps > v}
          style={{ height: 56 + v * 19 }}
          onClick={() => {
            note(tones[v])
            if (v === steps) advance()
            else mistake()
          }}
        >
          ✦
        </button>
      ))}
    </div>
  )
}
