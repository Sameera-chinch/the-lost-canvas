import React, { useState, useEffect } from 'react'
import './birthday.css'

export const stops = [
  'Memory Garden',
  'Message Tree',
  'Music Corner',
  'Dog Treasure Hunt',
  'Birthday Mini-Game',
]
export const missions = [
  'Find the floating frames',
  'Find the tree of tiny letters',
  'Find the golden music box',
  'Follow the glowing paw prints',
  'Find the birthday cake',
]
export const interactions = [
  'Visit the garden',
  'Visit the tree',
  'Play a song',
  'Open Pip’s present',
  'Light the candles',
]
const songs = [
  ['Golden hour', [392, 493.88, 587, 739.99, 659, 587, 493.88, 440]],
  ['Petal rain', [329.63, 392, 493.88, 587, 523, 493.88, 392, 329.63]],
  ['One more dance', [440, 554, 659, 880, 830, 659, 554, 493.88]],
]
function Album({ memories, finish, tree }) {
  const [selected, pick] = useState(-1)
  const entry = memories[selected]
  return (
    <>
      <div className={'keepsakes ' + (tree ? 'mail' : '')}>
        {[0, 1, 2].map((i) => (
          <button
            key={i}
            className={selected === i ? 'chosen' : ''}
            aria-pressed={selected === i}
            aria-label={(tree ? 'Letter ' : 'Photo ') + (i + 1)}
            onClick={() => pick(i)}
          >
            {tree ? (
              <span>{selected === i ? '♡' : '✉'}</span>
            ) : memories[i]?.photo ? (
              <img src={memories[i].photo} alt={'Memory ' + (i + 1)} />
            ) : (
              <span className="empty-print" />
            )}
            <small>0{i + 1}</small>
          </button>
        ))}
      </div>
      <div aria-live="polite" className="album-text">
        {tree ? entry?.letter : entry?.text}
      </div>
      <button className="gold" onClick={finish}>
        Continue along the trail
      </button>
    </>
  )
}
function Jukebox({ finish, playTune, stopTune }) {
  const [song, pick] = useState(-1)
  useEffect(() => () => stopTune(), [])
  return (
    <>
      <p>
        Try a music-box melody. These original previews hold a place for your
        favourite songs.
      </p>
      {songs.map(([title, notes], i) => (
        <button
          className="row song"
          key={title}
          onClick={() => {
            pick(i)
            playTune(notes)
          }}
        >
          {title}
          <span>{song === i ? '♫ Replay' : '▷ Play'}</span>
        </button>
      ))}
      <button className="gold" disabled={song < 0} onClick={finish}>
        Carry the tune
      </button>
    </>
  )
}

export function Candles({ tone, finish }) {
  const [sequence] = useState(() =>
    Array.from(
      { length: 5 },
      (_, i) => (i + Math.floor(Math.random() * 3)) % 4,
    ),
  )
  const [flash, light] = useState(-1),
    [progress, step] = useState(0),
    [phase, set] = useState('ready')
  useEffect(() => {
    if (phase !== 'listen') return
    const interrupted = () => {
      if (document.hidden) {
        light(-1)
        set('ready')
      }
    }
    document.addEventListener('visibilitychange', interrupted)
    const events = []
    sequence.forEach((id, i) => {
      events.push(
        setTimeout(
          () => {
            light(id)
            tone([523, 659, 784, 1046][id])
          },
          450 + i * 780,
        ),
      )
      events.push(setTimeout(() => light(-1), 990 + i * 780))
    })
    events.push(setTimeout(() => set('repeat'), 4400))
    return () => {
      document.removeEventListener('visibilitychange', interrupted)
      events.forEach(clearTimeout)
    }
  }, [phase])
  function tap(i) {
    if (phase !== 'repeat') return
    tone([523, 659, 784, 1046][i])
    if (i !== sequence[progress]) {
      set('miss')
      step(0)
      return
    }
    step(progress + 1)
    if (progress === 4) set('won')
  }
  return (
    <>
      <p aria-live="polite">
        {
          {
            ready:
              'Watch five flashes, then tap the candles in the same order.',
            listen: flash < 0 ? 'Watch closely…' : 'Candle ' + (flash + 1),
            repeat: 'Your turn! Repeat the five flashes.',
            miss: 'Pip blew out the candles! Watch the pattern and try again.',
            won: 'Five wishes lit. The flowers are parting…',
          }[phase]
        }
      </p>
      <div className="candles">
        {[0, 1, 2, 3].map((i) => (
          <button
            key={i}
            className={flash === i || phase === 'won' ? 'lit' : ''}
            disabled={phase !== 'repeat'}
            onClick={() => tap(i)}
            aria-label={'Candle ' + (i + 1)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <div className="wishes">
        {'✦'.repeat(progress)}
        {'✧'.repeat(5 - progress)}
      </div>
      {phase === 'won' ? (
        <button className="gold" onClick={finish}>
          Open the clearing
        </button>
      ) : (
        <button
          className="gold"
          disabled={phase === 'listen'}
          onClick={() => {
            step(0)
            set('listen')
          }}
        >
          {phase === 'ready'
            ? 'Show me the pattern'
            : phase === 'listen'
              ? 'Watching…'
              : 'Replay pattern'}
        </button>
      )}
    </>
  )
}
export function Stop({ stage, memories, finish, tone, playTune, stopTune }) {
  return (
    <>
      <h2>{stops[stage]}</h2>
      {stage < 2 ? (
        <Album tree={stage === 1} memories={memories} finish={finish} />
      ) : stage === 2 ? (
        <Jukebox {...{ finish, playTune, stopTune }} />
      ) : stage === 3 ? (
        <>
          <div className="treasure">🎀</div>
          <p>Pip dug up a golden candle for the birthday cake!</p>
          <button className="gold" onClick={finish}>
            Take the candle
          </button>
        </>
      ) : (
        <Candles tone={tone} finish={finish} />
      )}
    </>
  )
}
export function BirthdayIntro({ enter }) {
  return (
    <div className="story-scene">
      <section>
        <small>✦　Secret Birthday Chapter　✦</small>
        <h2>
          Password cracked… but you didn’t think that was the whole surprise,
          did you?
        </h2>
        <button className="gold" onClick={enter}>
          Follow the butterflies
        </button>
      </section>
    </div>
  )
}
export function Finale({ name, home, paused, letter }) {
  const [page, turn] = useState(0)
  useEffect(() => {
    if (page !== 0 || paused) return
    const id = setTimeout(() => turn(1), 5100)
    return () => clearTimeout(id)
  }, [paused, page])
  if (paused) return null
  return (
    <div className={'last-page page' + page} key={page}>
      {page === 0 ? (
        <h2>And there was one last page left to finish…</h2>
      ) : page === 1 ? (
        <>
          <h2>HAPPY BIRTHDAY, {name.toUpperCase()}! 🎂✨</h2>
          <button className="gold" onClick={() => turn(letter ? 2 : 3)}>
            {letter ? 'Open your letter' : 'Turn the last page'}
          </button>
        </>
      ) : page === 2 ? (
        <section className="paper">
          <p>{letter}</p>
          <button onClick={() => turn(3)}>Turn the last page　→</button>
        </section>
      ) : (
        <>
          <h2>
            Some people become memories. Some become stories. And some become a
            part of your canvas forever.
          </h2>
          <button className="gold" onClick={home}>
            Return to title
          </button>
        </>
      )}
    </div>
  )
}
