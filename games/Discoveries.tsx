import { useState } from 'react'
import { range, mix, type GameProps } from './common'
import { initials, beats } from '../story'

// Short challenges on the first and fourth leaf of each later world.
export default function Discoveries({
  id,
  n,
  help,
  note,
  win,
  mistake,
}: GameProps) {
  const [progress, step] = useState(0)
  const [layout] = useState(() => mix(range(n)))
  const [values] = useState(() =>
    range(n).map(() => Math.floor(Math.random() * 5)),
  )
  const [used, mark] = useState<number[]>([])
  function hit(pitch = 330 + progress * 35) {
    note(pitch)
    if (progress === n - 1) win()
    else step(progress + 1)
  }
  const target = values[progress]
  const hint = (yes: boolean) => (help && yes ? 'shine' : '')
  if (id === 5) {
    const word = initials[progress]
    return (
      <>
        <div className="word">_{word.slice(1)}</div>
        <div className="tiles">
          {'MPCLBS'.split('').map((c) => (
            <button
              key={c}
              className={hint(c === word[0])}
              onClick={() => (word[0] === c ? hit() : mistake())}
            >
              {c}
            </button>
          ))}
        </div>
      </>
    )
  }
  if (id === 8) {
    const cols = n === 6 ? 3 : 4,
      rows = n / cols
    return (
      <>
        <p>
          {progress} / {n} pieces bound
        </p>
        <div
          className="mosaic"
          style={{ gridTemplateColumns: 'repeat(' + cols + ',1fr)' }}
        >
          {layout.map((tile, i) => (
            <button
              key={i}
              aria-label={'Fragment ' + (tile + 1)}
              disabled={tile < progress}
              className={hint(tile === progress)}
              onClick={() => (tile === progress ? hit() : mistake())}
              style={{
                backgroundSize: cols * 100 + '% ' + rows * 100 + '%',
                backgroundPosition:
                  ((tile % cols) * 100) / (cols - 1) +
                  '% ' +
                  (Math.floor(tile / cols) * 100) / (rows - 1) +
                  '%',
              }}
            >
              <b>{tile + 1}</b>
            </button>
          ))}
        </div>
        <div className="binding">
          <img
            src="/atlas.webp"
            alt="A growing picture of the five worlds"
            style={{
              clipPath: 'inset(0 ' + (100 - (progress / n) * 100) + '% 0 0)',
            }}
          />
        </div>
      </>
    )
  }
  if (id === 10) {
    return (
      <>
        <p>
          Bar {progress + 1} / {n}
        </p>
        <div className="quiet">
          {range(5).map((i) => (
            <button
              key={i}
              aria-label={i === target ? 'Silent rest' : 'Singing note'}
              className={hint(i === target)}
              onClick={() => (i === target ? hit() : mistake())}
            >
              <svg viewBox="0 0 25 90" aria-hidden="true">
                {range(5).map((j) => (
                  <path
                    key={j}
                    d={
                      'M' +
                      (2 + 5 * j) +
                      ' ' +
                      (i === target ? 44 : 22 - 9 * Math.sin(i + j)) +
                      'V' +
                      (i === target ? 46 : 68 + 8 * Math.sin(i + j))
                    }
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                ))}
              </svg>
            </button>
          ))}
        </div>
      </>
    )
  }
  if (id === 13) {
    const remaining = beats[progress] - used.length
    return (
      <>
        <p>
          Bar {progress + 1} / {n}
        </p>
        <div className="word">
          {'●'.repeat(used.length)}
          {'○'.repeat(remaining)}
        </div>
        <div className="row">
          {[1, 2, 3].map((i) => (
            <button
              className="beat"
              key={i}
              aria-label={i + ' beats'}
              disabled={i > remaining}
              onClick={() => {
                if (i === remaining) {
                  mark([])
                  hit(390 + i * 85)
                } else {
                  note(320 + i * 85)
                  mark([...used, ...range(i)])
                }
              }}
            >
              {'♩'.repeat(i)}
            </button>
          ))}
        </div>
      </>
    )
  }
  if (id === 15) {
    const runes = ['↖', '↗', '↘', '↙', '←', '→'],
      mirror = [1, 0, 3, 2, 5, 4]
    return (
      <>
        <div className="word reflection">{runes[target]} │ ?</div>
        <div className="tiles">
          {runes.map((v, i) => (
            <button
              className={hint(i === mirror[target])}
              key={v}
              onClick={() => (i === mirror[target] ? hit() : mistake())}
            >
              {v}
            </button>
          ))}
        </div>
      </>
    )
  }
  if (id === 18) {
    return (
      <>
        <p>
          {progress} / {n} moons
        </p>
        <div className="tiles phases">
          {layout.map((v, i) => (
            <button
              key={i}
              aria-label={'Moon ' + (v + 1) + ' of ' + n}
              className={hint(v === progress)}
              disabled={v < progress}
              onClick={() => (v === progress ? hit() : mistake())}
            >
              <svg viewBox="0 0 70 70" aria-hidden="true">
                <circle
                  cx="35"
                  cy="35"
                  r="26"
                  stroke="#fff6d1"
                  fill="#ffdb7e"
                />
                <path
                  fill="#193445"
                  d={
                    'M35 9A26 26 0 0 0 35 61A' +
                    Math.abs((1 - (2 * v) / (n - 1)) * 26) +
                    ' 26 0 0 ' +
                    (v * 2 > n - 1 ? '1' : '0') +
                    ' 35 9'
                  }
                />
              </svg>
            </button>
          ))}
        </div>
      </>
    )
  }
  if (id === 20) {
    const directions = ['N', 'E', 'S', 'W']
    const pos = target % 4
    return (
      <>
        <p>
          Find north · {progress + 1} / {n}
        </p>
        <div className="compass-rose">
          {directions.map((d, i) => (
            <button
              key={d}
              style={{ rotate: (i + pos) * 90 + 'deg' }}
              className={hint(d === 'N')}
              aria-label={d}
              onClick={() => (d === 'N' ? hit() : mistake())}
            >
              <span style={{ rotate: -(i + pos) * 90 + 'deg' }}>{d}</span>
            </button>
          ))}
          <b>✧</b>
        </div>
      </>
    )
  }
  const value =
    progress % 2 === 0 ? progress / 2 : n - 1 - Math.floor(progress / 2)
  return (
    <>
      <p>{value + 1} is the next star</p>
      <div className="tiles">
        {layout.map((v) => (
          <button
            key={v}
            className={hint(value === v)}
            disabled={used.includes(v)}
            onClick={() => {
              if (value !== v) return mistake()
              mark([...used, v])
              hit()
            }}
          >
            {v + 1}
          </button>
        ))}
      </div>
    </>
  )
}
