import React, { useEffect, useState, useRef, useLayoutEffect } from 'react'
import { files, caseLabel, points, leads, available } from './cases'
const puzzleNames = [
  'Restore the pigment',
  'Rebind the story',
  'Echo the bells',
  'Rewind the missing minute',
  'Guide the puppies',
  'Decode the mirror',
  'Rewrite the index',
]
const options = [
  ['Yellow', 'Red', 'Blue'],
  ['Moon', 'Bell', 'Tree', 'Seed'],
  ['Low', 'Middle', 'High'],
  [],
  [],
  ['R', 'A', 'M', 'I'],
  files.slice(0, 6).map((c) => c.token),
]
const instructions = [
  'Pick the two primary paints that could have made the surviving print.',
  'Tap the four impressions in their original order. The rubbing gives the rules.',
  'Watch the four notes in the echo, then play them back in order. The lights work without sound.',
  'Restore the clock to the first missing minute. The brass wheel advances both hands. The silver wheel moves only the minutes.',
  'Collect both pups and reach the gate in 12 moves. Stone tiles block the way.',
  'The mirror shows DULP. Move each letter three places back in the alphabet, then reverse the result.',
  'Match each surviving object to the loss it can undo. The last choice will change the command.',
]
export function PuzzleRoom({ i, win, tone }) {
  const [picks, choose] = useState([]),
    [feedback, say] = useState(''),
    [lit, light] = useState(-1),
    [listening, listen] = useState(false)
  const [notes] = useState(() =>
    Array.from({ length: 4 }, () => Math.floor(Math.random() * 3)),
  )
  const [clock, rotate] = useState([11, 30])
  const [pos, move] = useState(0),
    [rescued, keep] = useState([]),
    [steps, count] = useState(0)
  const order = [
    [1, 2],
    [3, 2, 1, 0],
    notes,
    [],
    [],
    [2, 3, 0, 1],
    [2, 0, 4, 1, 5, 3],
  ][i]
  const prompt = ['Sound', 'Colour', 'Animals', 'Stories', 'Identity', 'Memory']
  const f = files[i]
  useEffect(() => {
    if (!listening) return
    const ids = []
    notes.forEach((n, k) => {
      ids.push(
        setTimeout(
          () => {
            light(n)
            tone([392, 523, 659][n])
          },
          400 + k * 760,
        ),
      )
      ids.push(setTimeout(() => light(-1), 910 + k * 760))
    })
    ids.push(setTimeout(() => listen(false), 3400))
    return () => ids.forEach(clearTimeout)
  }, [listening])
  function select(k) {
    if (listening) return
    if (i === 2) tone([392, 523, 659][k])
    const next = [...picks, k]
    if (i === 6 && k !== order[picks.length]) {
      say('That object belongs to a different case. Review the evidence.')
      return
    }
    choose(next)
    say('')
    if (next.length === order.length) {
      if ((i === 0 ? [...next].sort() : next).join() === order.join()) win()
      else {
        say(
          [
            'That mix leaves no violet.',
            'The pages don’t match the impressions.',
            'A note slipped. Listen again.',
            '',
            '',
            'Check the shift before reversing the letters.',
          ][i],
        )
        choose([])
      }
    }
  }
  function reset() {
    choose([])
    say('')
    move(0)
    count(0)
    keep([])
  }
  function walk(k) {
    const n = pos + k
    if (
      steps >= 12 ||
      n < 0 ||
      n > 24 ||
      Math.abs((n % 5) - (pos % 5)) > 1 ||
      [1, 8, 11, 13, 17].includes(n)
    )
      return
    move(n)
    count(steps + 1)
    if ([2, 10].includes(n) && !rescued.includes(n)) keep([...rescued, n])
    if (n === 24 && rescued.length === 2) win()
    else if (steps === 11) say('The gate closed. Try a shorter path.')
  }
  const pool = i === 6 ? [4, 2, 5, 1, 0, 3] : options[i].map((_, k) => k)
  return (
    <>
      <small>Fieldwork · {caseLabel(i)}</small>
      <h2>{puzzleNames[i]}</h2>
      <p>{instructions[i]}</p>
      {i < 2 && <blockquote>{f.observation}</blockquote>}
      {i === 5 && <div className="cipher">ABCDEFGHIJKLMNOPQRSTUVWXYZ</div>}
      {i === 6 && (
        <h3>
          {prompt[picks.length]} · {picks.length + 1}/6
        </h3>
      )}
      {i === 3 ? (
        <>
          <div className="dial">
            {String(clock[0]).padStart(2, '0')} :{' '}
            {String(clock[1]).padStart(2, '0')}
          </div>
          <div className="tiles">
            <button
              onClick={() =>
                rotate([(clock[0] % 12) + 1, (clock[1] + 15) % 60])
              }
            >
              Brass +1 h, +15 m
            </button>
            <button onClick={() => rotate([clock[0], (clock[1] + 15) % 60])}>
              Silver +15 m
            </button>
          </div>
          <button
            className="gold"
            onClick={() =>
              clock[0] === 8 && clock[1] === 15
                ? win()
                : say('Check the time on the punched ticket.')
            }
          >
            Set the clock
          </button>
        </>
      ) : i === 4 ? (
        <>
          <div className="refuge">
            {Array.from({ length: 25 }, (_, k) => (
              <div
                key={k}
                className={[1, 8, 11, 13, 17].includes(k) ? 'stone' : ''}
              >
                {pos === k
                  ? '♦'
                  : k === 24
                    ? '⚑'
                    : [2, 10].includes(k) && !rescued.includes(k)
                      ? '🐕'
                      : ''}
              </div>
            ))}
          </div>
          <div className="tiles">
            {[-1, -5, 5, 1].map((d, j) => (
              <button key={d} onClick={() => walk(d)}>
                {'←↑↓→'[j]}
              </button>
            ))}
          </div>
          {rescued.length}/2 rescued · {12 - steps} moves left
        </>
      ) : (
        <>
          {i === 2 && (
            <button
              className="gold"
              disabled={listening}
              onClick={() => {
                reset()
                listen(true)
              }}
            >
              {listening ? 'Listen…' : 'Play echo'}
            </button>
          )}
          <div className="tiles">
            {pool.map((k) => (
              <button
                className={lit === k ? 'ringing' : ''}
                disabled={listening || (i !== 2 && picks.includes(k))}
                key={k}
                onClick={() => select(k)}
              >
                {options[i][k]}
              </button>
            ))}
          </div>
          <div className="picked">
            {picks.map((k) => options[i][k]).join(' · ') || '◇'}
          </div>
        </>
      )}
      {feedback && <p role="status">{feedback}</p>}
      {i !== 3 && (
        <button disabled={listening} onClick={reset}>
          Reset
        </button>
      )}
    </>
  )
}
const answers = [
  [
    'The flowers are still here. Look at the stems. Nobody cut them.',
    null,
    'Green is two colours. My apron survived, but the yellow thread in the hem didn’t.',
  ],
  [
    null,
    'Once I could. Now every tree in the catalogue has the same name.',
    'Follow the blue lights. Something scratched at the shelves long after closing.',
  ],
  [
    'The same foundry made all four bells. They were never silent before today.',
    'My mother sang it differently every time. I still know every version.',
    null,
  ],
  [
    'The short one is for visitors with four legs. Strange, I can’t remember the last one.',
    null,
    'It rained ink for exactly sixteen minutes. I wrote down the time. The ink vanished.',
  ],
  [
    null,
    'Today? Half a biscuit each. I had a bowl for every name in that book.',
    'Look for the trail behind the collars. A little dog took the keys and ran.',
  ],
  [
    'A little red. A little blue. The first thing we made that was ours.',
    'You already have it. Look closely at the signature.',
    null,
  ],
  [
    'Here, just outside the glass. Can’t you see him breathing?',
    null,
    'One ending. One signature. That is all I ask.',
  ],
]
export function Question({ f, onDone }) {
  const [reply, say] = useState('')
  return (
    <>
      <small>Interview · {f.role}</small>
      <h2>{f.witness}</h2>
      <blockquote>{f.claim}</blockquote>
      {f.questions.map((q, i) => (
        <button
          className="row"
          key={q}
          onClick={() =>
            i === f.ask
              ? onDone()
              : say('“' + answers[files.indexOf(f)][i] + '”')
          }
        >
          {q}
        </button>
      ))}
      <p role="status">{reply}</p>
    </>
  )
}
export function CaseList({ records, select }) {
  return (
    <div className="case-list">
      {files.map((f, i) => (
        <button
          className="row"
          key={i}
          disabled={!available(records, i)}
          onClick={() => select(i)}
        >
          <span>
            {caseLabel(i)} · {f.title}
          </span>
          <small>
            {records[i].solved
              ? 'Solved'
              : available(records, i)
                ? 'Open'
                : i === 6
                  ? 'Solve all'
                  : f.threshold + ' DP'}
          </small>
        </button>
      ))}
    </div>
  )
}
export function Journal({ records, index, who, solve, objective }) {
  const [view, change] = useState(index),
    [pins, pin] = useState([]),
    [msg, say] = useState('')
  const board = useRef(null),
    thread = useRef(null)
  useLayoutEffect(() => {
    if (pins.length !== 2) return
    const draw = () => {
      const tray = board.current.getBoundingClientRect()
      const ends = pins.map((k) => {
        const b = board.current
          .querySelector('[data-pin="' + k + '"]')
          .getBoundingClientRect()
        return [b.right - tray.left - 14, b.top - tray.top + 12]
      })
      const [[x, y], [u, v]] = ends
      thread.current.setAttribute(
        'points',
        [
          [x, y],
          [x + 17, y - 6],
          [x + 17, v - 17],
          [u, v - 17],
          [u, v],
        ].join(' '),
      )
    }
    const observer = new ResizeObserver(draw)
    observer.observe(board.current)
    draw()
    return () => observer.disconnect()
  }, [pins])
  const f = files[view],
    r = records[view],
    all = leads(view)
  const ready = r.puzzle && !r.solved && view === index
  function connect(k) {
    say('')
    pin(pins.includes(k) ? pins.filter((p) => p !== k) : [...pins.slice(-1), k])
  }
  function decide(k) {
    if (!f.pair.every((e) => pins.includes(e))) {
      say(
        'Those clues don’t both answer the question. Replace one of the pins.',
      )
      return
    }
    if (k !== f.answer) {
      say('That theory contradicts the evidence. Try another explanation.')
      return
    }
    solve()
  }
  return (
    <>
      <small>Detective Journal · {points(records)} DP</small>
      <div className="tabs">
        {files.map((c, i) => (
          <button
            key={i}
            aria-label={caseLabel(i)}
            aria-pressed={view === i}
            disabled={!available(records, i)}
            onClick={() => {
              change(i)
              pin([])
              say('')
            }}
          >
            {i === 6 ? '✦' : '0' + (i + 1)}
            {records[i].solved ? ' ✓' : ''}
          </button>
        ))}
      </div>
      <h2>{f.title}</h2>
      <p>{r.solved ? f.solved : view === index ? objective : f.opening}</p>
      <div className="dossier">
        <span>
          Suspect · {f.witness}, {f.role}
        </span>
        <span>
          {['field', 'voice', 'relic'].filter((k) => r[k]).length}/3 clues ·{' '}
          {r.secret ? 'Secret found' : 'Secret missing'}
        </span>
      </div>
      <h3>{ready ? f.prompt : 'Evidence board'}</h3>
      {ready && (
        <p>
          {who
            ? 'Switch to Mira in the field to connect evidence.'
            : 'Pin two pieces of evidence, then select a theory.'}
        </p>
      )}
      <div ref={board} className="pins">
        {Object.entries(all).map(([k, [name, desc]]) => {
          const known = k === 'past' || r[k]
          return (
            <button
              key={k}
              className={pins.includes(k) ? 'pinned' : ''}
              onClick={() => connect(k)}
              disabled={!known || !!who || !ready}
              data-pin={k}
            >
              <strong>
                {known
                  ? name
                  : '?　' +
                    {
                      field: 'Scene',
                      voice: 'Testimony',
                      secret: 'Secret',
                      relic: 'Scent',
                    }[k]}
              </strong>
              {known && (k === 'past' ? 'Earlier case · ' : '')}
              {known && desc}
            </button>
          )
        })}
        {pins.length === 2 && (
          <svg aria-hidden="true" className="thread">
            <polyline
              fill="none"
              ref={thread}
              stroke="#bb3120"
              strokeWidth="2"
            />
          </svg>
        )}
      </div>
      {ready && !who && (
        <>
          {f.theories.map((s, k) => (
            <button
              className="row"
              key={s}
              disabled={pins.length !== 2}
              onClick={() => decide(k)}
            >
              {s}
            </button>
          ))}
          <p role="status">{msg}</p>
        </>
      )}
      <div className="statusline">
        {r.solved ? 'Case closed' : r.puzzle ? 'Decoded' : 'Puzzle pending'} ·{' '}
        {view < 5
          ? 'Next case at ' +
            files[view + 1].threshold +
            ' DP and case completion'
          : view === 5
            ? 'Final case needs all six solved'
            : records.filter((x) => x.solved).length + ' / 7 solved'}
      </div>
    </>
  )
}
