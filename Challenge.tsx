import React, { useState, useEffect, useMemo } from 'react'
import { worlds, special, rules, rewards, difficulties, copy } from './story'
const Discoveries = React.lazy(() => import('./games/Discoveries'))
const chapters = [
  null,
  React.lazy(() => import('./games/Library')),
  React.lazy(() => import('./games/Grove')),
  React.lazy(() => import('./games/Moon')),
  React.lazy(() => import('./games/Sky')),
]
export const prepareGame = (i: number) =>
  [
    () => {},
    () => import('./games/Library'),
    () => import('./games/Grove'),
    () => import('./games/Moon'),
    () => import('./games/Sky'),
  ][i]?.()
function shuffle(a: number[]) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
type Props = {
  id: number
  win: (amount: number) => void
  note: (pitch: number) => void
}
export default function Challenge(props: Props) {
  const [difficulty, set] = useState(0),
    [attempt, start] = useState(0),
    [losses, lose] = useState(0)
  const { id } = props,
    rule = special[id] ?? rules[id % 5]
  const target = rule.targets[difficulty]
  return (
    <>
      <small>
        Page {String(id + 1).padStart(2, '0')} ·{' '}
        {worlds[Math.floor(id / 5)].name}
      </small>
      <h2>{worlds[Math.floor(id / 5)].games[id % 5]}</h2>
      <p>{rule.hint}</p>
      {!attempt ? (
        <>
          <div className="row">
            {difficulties.map((d, i) => (
              <button
                key={d}
                aria-pressed={i === difficulty}
                onClick={() => set(i)}
              >
                {d}
              </button>
            ))}
          </div>
          <p>
            {target}{' '}
            {special[id]?.unit ??
              ['rounds', 'pairs', 'notes', 'tiles', 'rows'][id % 5]}{' '}
            · +{rewards[difficulty]} colour
          </p>
          <button className="gold" onClick={() => start(1)}>
            Play
          </button>
        </>
      ) : (
        <Round
          {...props}
          key={attempt}
          n={target}
          difficulty={difficulty}
          loss={() => lose(losses + 1)}
          retry={
            <>
              <button className="gold" onClick={() => start(attempt + 1)}>
                Try again
              </button>
              {losses >= 2 && (
                <button
                  onClick={() => {
                    set(0)
                    start(attempt + 1)
                  }}
                >
                  Let Pip help
                </button>
              )}
            </>
          }
          help={losses >= 2 && difficulty === 0}
        />
      )}
    </>
  )
}
function Round({
  id,
  n,
  difficulty,
  win,
  note,
  loss,
  retry,
  help,
}: Props & {
  n: number
  difficulty: number
  loss: () => void
  retry: React.ReactNode
  help: boolean
}) {
  const mode = id % 5,
    w = Math.floor(id / 5),
    symbols = worlds[w].symbols.split(' ')
  const [score, step] = useState(0),
    [selected, pick] = useState(-1),
    [matched, pair] = useState<number[]>([]),
    [flash, light] = useState(-1),
    [failed, fail] = useState(false),
    [mistakes, miss] = useState(0),
    [pos, move] = useState(0)
  const [second, reveal] = useState(-1)
  useEffect(() => {
    if (second < 0) return
    const timer = setTimeout(() => {
      pick(-1)
      reveal(-1)
    }, 800)
    return () => clearTimeout(timer)
  }, [second])
  const tiles = useMemo(
    () =>
      shuffle(
        Array.from({ length: mode === 1 ? 2 * n : n }, (_, i) =>
          mode === 1 ? i % n : i + 1,
        ),
      ),
    [n, mode],
  )
  const [round, restart] = useState(0)
  const seq = useMemo(
    () => Array.from({ length: n }, () => Math.floor(Math.random() * 4)),
    [n],
  )
  const odd = useMemo(
    () => Math.floor(Math.random() * (6 + difficulty * 3)),
    [score, difficulty],
  )
  useEffect(() => {
    if (mode !== 2 || special[id]) return
    const replay = () => {
      if (!document.hidden) {
        light(-1)
        step(0)
        restart((v) => v + 1)
      }
    }
    document.addEventListener('visibilitychange', replay)
    const timers = seq.flatMap((v, i) => [
      setTimeout(
        () => {
          light(v)
          note(330 + v * 100)
        },
        500 + i * 900,
      ),
      setTimeout(() => light(-1), 1120 + i * 900),
    ])
    timers.push(setTimeout(() => light(-2), seq.length * 900 + 500))
    return () => {
      timers.forEach(clearTimeout)
      document.removeEventListener('visibilitychange', replay)
    }
  }, [seq, mode, round])
  function hit() {
    if (score + 1 === n) win(rewards[difficulty])
    else step(score + 1)
  }
  function wrong() {
    if (mistakes >= (help ? Infinity : mode === 1 ? n * 3 : 2 - difficulty)) {
      fail(true)
      loss()
    } else miss(mistakes + 1)
  }
  if (failed)
    return (
      <>
        <p>{copy.retry}</p>
        {retry}
      </>
    )
  const Game = mode === 0 || mode === 3 ? Discoveries : chapters[w]
  if (special[id] && Game)
    return (
      <>
        <p role="status">
          {difficulties[difficulty]} · {n} {special[id].unit} · +
          {rewards[difficulty]} colour{' '}
          {mistakes > 0 && ' · ' + mistakes + ' misses'}
        </p>
        <React.Suspense fallback={<p>Painting the page…</p>}>
          <Game
            id={id}
            n={n}
            win={() => win(rewards[difficulty])}
            note={note}
            mistake={wrong}
            help={help}
          />
        </React.Suspense>
      </>
    )
  const cols =
    mode === 4 ? n : mode === 2 ? 2 : mode === 0 ? 3 : tiles.length % 3 ? 4 : 3
  const cells =
    mode === 4
      ? n * n
      : mode === 2
        ? 4
        : mode === 0
          ? 6 + difficulty * 3
          : tiles.length
  return (
    <>
      <p role="status">
        {difficulties[difficulty]} ·{' '}
        {mode === 4 ? Math.floor(pos / n) + 1 : score} / {n} · +
        {rewards[difficulty]} colour{' '}
        {mistakes > 0 && ' · ' + mistakes + ' misses'}
      </p>
      <div
        className="tiles"
        style={{ gridTemplateColumns: 'repeat(' + cols + ',1fr)' }}
      >
        {Array.from({ length: cells }, (_, i) => {
          const wall =
            mode === 4 &&
            i % n !== 0 &&
            i % n !== n - 1 &&
            Math.floor(i / n) !== (w + 2) % n &&
            (i + w) % 3 === 1 &&
            i < n * (n - 1)
          const done = mode === 3 ? tiles[i] <= score : matched.includes(i)
          const label =
            mode === 0
              ? symbols[(score + (i === odd ? 1 : 0)) % 6]
              : mode === 1
                ? selected === i || second === i || done || help
                  ? symbols[tiles[i]]
                  : '?'
                : mode === 2
                  ? symbols[i]
                  : mode === 3
                    ? tiles[i]
                    : i === pos
                      ? '●'
                      : wall
                        ? '■'
                        : i === cells - 1
                          ? '★'
                          : '·'
          return (
            <button
              key={i}
              className={
                flash === i ||
                (help &&
                  ((mode === 0 && i === odd) ||
                    (mode === 2 && i === seq[score])))
                  ? 'shine'
                  : ''
              }
              disabled={
                second >= 0 ||
                done ||
                wall ||
                (mode === 2 && flash !== -2) ||
                selected === i
              }
              onClick={() => {
                note(330 + i * 100)
                if (mode === 0) return i === odd ? hit() : wrong()
                if (mode === 1) {
                  if (selected === -1) return pick(i)
                  if (tiles[selected] !== tiles[i]) {
                    reveal(i)
                    wrong()
                    return
                  }
                  pick(-1)
                  pair([...matched, selected, i])
                  hit()
                }
                if (mode === 2) return i === seq[score] ? hit() : wrong()
                if (mode === 3) return tiles[i] === score + 1 ? hit() : wrong()
                if (
                  mode === 4 &&
                  Math.abs((i % n) - (pos % n)) +
                    Math.abs(Math.floor(i / n) - Math.floor(pos / n)) ===
                    1
                ) {
                  move(i)
                  if (i === cells - 1) win(rewards[difficulty])
                }
              }}
            >
              {label}
            </button>
          )
        })}
      </div>
      {mode === 2 && (
        <p>
          {flash === -2 ? 'Your turn' : 'Watch closely…'}{' '}
          {help && seq.map((i) => symbols[i]).join(' ')}
        </p>
      )}
    </>
  )
}
