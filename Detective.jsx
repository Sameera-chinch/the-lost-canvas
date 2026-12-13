import React, { useState, useEffect, useRef } from 'react'
import InvestigationScene from './InvestigationScene'
import { Question, Journal, CaseList, PuzzleRoom } from './Deduction'
import {
  files,
  caseLabel,
  available,
  loadCases,
  points,
  saveKey,
  rewards,
  target,
  leads,
} from './cases'
import { control, keys } from './world'
import './detective.css'
const prompts = {
  field: 'Examine',
  voice: 'Question',
  secret: 'Discover secret',
  relic: 'Retrieve clue',
  puzzle: 'Decode evidence',
  board: 'Connect evidence',
}
const names = {
  field: 'Mira',
  voice: 'Mira',
  relic: 'Pip',
  track: 'Pip',
  puzzle: 'Mira',
  board: 'Mira',
}
const controls = [
  'W A S D · move     Shift · run     X · stop',
  'Space · jump     F · flip     R · climb',
  'C · crouch     B · dance     Q · switch',
  'V · stay     G · follow     E · interact',
  'Drag or arrows · look     Scroll · zoom',
  'J · Detective Journal     Esc · pause',
]
const credits = [
  [
    'The first stroke',
    'A violet streak spills across the glass. Every colour Mira mixed returns to the wood.',
  ],
  [
    'The second ending',
    'Words run back into Quill’s books. Somewhere in the city, a bell misses a note. Another answers.',
  ],
  [
    'The lost minute',
    'The clock strikes 08:15. Vale remembers the visitors. The shelter gates swing open.',
  ],
  [
    'The living archive',
    'The glass dog blinks. Pip barks back. The reflection steps out of the frame and runs home with the others.',
  ],
  [
    'The Erasure has ended',
    '“What do we draw tomorrow?” Mira asks. Pip plants one muddy paw on the next clean page.',
  ],
]
export function CaseMenu({ choose }) {
  const { records } = loadCases()
  return (
    <>
      <h2>Detective Journal</h2>
      <p>
        {points(records)} Detective Points ·{' '}
        {records.filter((r) => r.solved).length} / 7 cases solved
      </p>
      <CaseList records={records} select={choose} />
    </>
  )
}
export default function Detective({
  start,
  style,
  home,
  Pad,
  Icon,
  inputs,
  camera,
  tone,
  music,
  hush,
  initialSound,
  onSound,
  touch,
  pad,
}) {
  const [book, save] = useState(() => ({ ...loadCases(), index: start })),
    [who, switchTo] = useState(0),
    [wait, stay] = useState(false)
  const [phase, scene] = useState('intro'),
    [modal, open] = useState(''),
    [hud, show] = useState('||'),
    [notice, toast] = useState(''),
    [sound, mute] = useState(initialSound)
  const [ending, frame] = useState(0),
    [epoch, reset] = useState(0)
  const { records, index } = book,
    r = records[index],
    f = files[index],
    dp = points(records),
    final = index === 6
  const goal = target(index, r, who),
    [near, meters, angle] = hud.split('|')
  const objective = {
    field: 'Examine the ' + f.item.toLowerCase(),
    voice: 'Question ' + f.witness,
    track: 'Follow the scent · ' + (r.tracks || 0) + ' / 3',
    relic: 'Fetch the ' + f.relic.toLowerCase(),
    puzzle: 'Decode the evidence',
    board: 'Link two clues in the journal',
    exit: f.lead,
  }[goal]
  const need = (k) => names[k] && names[k] !== ['Mira', 'Pip'][who]
  const timer = useRef(null)
  function tell(text) {
    toast(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => toast(''), 3200)
  }
  function update(data) {
    save((old) => ({
      ...old,
      records: old.records.map((entry, i) =>
        i === old.index ? { ...entry, ...data } : entry,
      ),
    }))
  }
  function award(k) {
    if (r[k]) return
    update({ [k]: true })
    tone(784)
    tell(
      '+' +
        rewards(index)[k] +
        ' DP  ·  ' +
        (leads(index)[k]?.[0] ||
          (k === 'puzzle' ? 'Puzzle solved' : 'Case solved')),
    )
  }
  function change(i) {
    if (!available(records, i)) return
    control.reset()
    switchTo(0)
    stay(false)
    open('')
    show('||')
    toast('')
    frame(0)
    save((old) => ({ ...old, index: i }))
    reset((n) => n + 1)
    scene('intro')
  }
  function skip() {
    if (phase === 'intro') {
      scene('walk')
      return
    }
    if (phase !== 'closing') return
    if (!final) change(index + 1)
    else if (ending < 4) frame((n) => n + 1)
    else {
      save((s) => ({ ...s, finished: true }))
      scene('done')
    }
  }
  function interact(k) {
    if (need(k)) {
      control.act = 'switch'
      return
    }
    if (k === 'field' || k === 'relic' || k === 'secret') {
      award(k)
      open(k)
      return
    }
    if (k === 'voice' || k === 'puzzle' || k === 'board') open(k)
  }
  function notify(k, value) {
    if (k === 'hud') {
      show(value)
      return
    }
    if (modal) return
    if (k === 'skip') {
      skip()
      return
    }
    if (phase !== 'walk') return
    if (k === 'switch') {
      switchTo(1 - who)
      stay(false)
      return
    }
    if (k === 'follow' || k === 'stay') {
      stay(k === 'stay')
      return
    }
    if (k === 'track') {
      const n = (r.tracks || 0) + 1
      update({ tracks: n })
      tone(392 + n * 98)
      tell(
        n === 3
          ? 'Pip found a seam in the wall. Follow him through.'
          : 'Pip caught the scent · ' + n + ' / 3',
      )
      return
    }
    if (k === 'arrive') {
      scene('closing')
      toast('')
      control.reset()
      return
    }
    interact(k)
  }
  useEffect(() => {
    localStorage.setItem(saveKey, JSON.stringify(book))
  }, [book])
  useEffect(
    () => () => {
      clearTimeout(timer.current)
      control.reset()
    },
    [],
  )
  useEffect(() => {
    if (index === 2 && !r.puzzle && sound) hush()
    else music(sound, phase === 'closing' && final)
  }, [sound, index, phase === 'closing', index === 2 && !!r.puzzle])
  useEffect(() => {
    if (modal || phase === 'walk' || phase === 'done') return
    const t = setTimeout(skip, phase === 'intro' ? 6500 : final ? 6200 : 5600)
    return () => clearTimeout(t)
  }, [index, phase, ending, modal, epoch])
  useEffect(() => {
    keys.clear()
    control.joy = [0, 0]
    control.act = ''
    function down(e) {
      const k = e.key.toLowerCase()
      if (e.repeat) return
      if (k === 'escape') {
        open(modal ? '' : 'pause')
        return
      }
      if (k === 'j' && phase === 'walk' && (!modal || modal === 'board')) {
        open(modal ? '' : 'board')
        return
      }
      if (modal) return
      if (k === 'e' && phase !== 'walk') {
        skip()
        return
      }
      keys.add(k)
      if (inputs[k]) {
        e.preventDefault()
        control.act = inputs[k]
      }
    }
    function up(e) {
      keys.delete(e.key.toLowerCase())
    }
    function blur() {
      keys.clear()
      control.joy = [0, 0]
      if (!modal && phase === 'walk') open('pause')
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [modal, phase, index, ending])
  function solve() {
    award('solved')
    open('resolution')
  }
  const restore = phase === 'closing' || phase === 'done'
  const sceneData = {
    index,
    r,
    who,
    wait,
    ending,
    phase: phase === 'done' ? 'closing' : phase,
    paused: !!modal,
  }
  return (
    <main className={'detective ' + (restore ? 'restored' : '')}>
      <div
        key={epoch}
        className="world field-scene"
        {...camera}
        style={{
          '--fade': r.solved ? '0%' : (index === 0 ? 51 : 18 + index * 9) + '%',
        }}
      >
        <InvestigationScene game={sceneData} style={style} notify={notify} />
      </div>
      {!modal && phase === 'walk' && (
        <>
          <div className="quest">
            <small>
              {caseLabel(index)} · {f.title}
            </small>
            <div>
              {need(goal) ? 'Switch to ' + names[goal] + ' · ' : ''}
              {objective}
            </div>
            <span>
              {who ? 'Pip' : 'Mira'} · {wait ? 'Companion waiting' : 'Together'}
            </span>
          </div>
          <nav>
            <button
              className="journal-key"
              aria-label="Detective Journal"
              onClick={() => open('board')}
            >
              <Icon id="book" />
              {dp} DP
            </button>
            <button
              className="round"
              aria-label="Sound"
              onClick={() => {
                onSound(!sound)
                mute(!sound)
              }}
            >
              <Icon id={sound ? 'sound' : 'mute'} />
            </button>
            <button
              className="round"
              aria-label="Controls"
              onClick={() => open('controls')}
            >
              <Icon id="help" />
            </button>
            <button
              className="round"
              aria-label="Pause"
              onClick={() => open('pause')}
            >
              <Icon id="pause" />
            </button>
          </nav>
          {meters !== '' && +meters >= 0 && (
            <div className="compass">
              <strong
                style={{ transform: 'rotate(' + Number(angle) / 10 + 'rad)' }}
              >
                ↑
              </strong>
              {meters} m
            </div>
          )}
          {notice && (
            <div className="lead-toast" role="status">
              {notice}
            </div>
          )}
          {touch ? (
            <Pad />
          ) : (
            <div className="tips">
              WASD　Move　 ·　 Q　Switch　 ·　 E　Investigate　 ·　 J　Journal　
              ·　 Drag　Look
            </div>
          )}
          {(near || need(goal)) && (
            <button
              className="gold prompt"
              onClick={() => {
                control.act = near ? 'use' : 'switch'
              }}
            >
              {near
                ? need(near)
                  ? 'Switch to ' + names[near]
                  : 'E　' + prompts[near]
                : 'Q　Switch to ' + names[goal]}
            </button>
          )}
        </>
      )}
      {!modal && phase !== 'walk' && (
        <section className={'cutscene ' + phase} key={phase + ending}>
          <header>
            <small>
              {phase === 'intro'
                ? caseLabel(index) + '　 /　 ' + f.place
                : phase === 'closing' && final
                  ? 'Epilogue · 0' + (ending + 1)
                  : 'The Lost Canvas'}
            </small>
            <h2>
              {phase === 'intro'
                ? f.title
                : phase === 'done'
                  ? 'The truth, in living colour'
                  : final
                    ? credits[ending][0]
                    : files[index + 1].place}
            </h2>
          </header>
          <footer>
            <p>
              {phase === 'intro'
                ? f.opening
                : phase === 'done'
                  ? 'Seven cases solved · ' +
                    dp +
                    ' Detective Points · ' +
                    records.filter((a) => a.secret).length +
                    ' / 7 secrets'
                  : final
                    ? credits[ending][1]
                    : f.bridge}
            </p>
            {phase === 'done' ? (
              <button className="gold" onClick={home}>
                Return to title
              </button>
            ) : (
              <button onClick={skip}>
                {phase === 'intro' ? 'Investigate' : 'Continue'}　→
              </button>
            )}
          </footer>
        </section>
      )}
      {modal && (
        <div className="modal">
          <article className={'case-paper ' + modal}>
            <button
              className="close"
              aria-label="Close"
              onClick={() => open('')}
            >
              <Icon id="close" />
            </button>
            {['field', 'voiceFound', 'relic', 'secret'].includes(modal) && (
              <>
                <small>
                  Evidence logged · +
                  {rewards(index)[modal === 'voiceFound' ? 'voice' : modal]} DP
                </small>
                <h2>
                  {leads(index)[modal === 'voiceFound' ? 'voice' : modal][0]}
                </h2>
                <blockquote>
                  {leads(index)[modal === 'voiceFound' ? 'voice' : modal][1]}
                </blockquote>
                <button className="gold" onClick={() => open('')}>
                  Back to the trail
                </button>
              </>
            )}
            {modal === 'voice' && (
              <Question
                f={f}
                onDone={() => {
                  award('voice')
                  open('voiceFound')
                }}
              />
            )}
            {modal === 'puzzle' && (
              <PuzzleRoom
                i={index}
                tone={tone}
                win={() => {
                  award('puzzle')
                  open('board')
                }}
              />
            )}
            {modal === 'board' && (
              <Journal
                records={records}
                index={index}
                who={who}
                objective={objective}
                solve={solve}
              />
            )}
            {modal === 'resolution' && (
              <>
                <small>
                  {caseLabel(index)} solved · +{rewards(index).solved} DP
                </small>
                <h2>{f.token}</h2>
                <p>{f.solved}</p>
                <p>
                  {dp} DP　·　
                  {final
                    ? 'All seven cases closed'
                    : files[index + 1].title + ' unlocked'}
                </p>
                <button className="gold" onClick={() => open('')}>
                  {f.lead}
                </button>
              </>
            )}
            {modal === 'pause' && (
              <>
                <h2>Investigation paused</h2>
                <button className="gold" onClick={() => open('')}>
                  Resume
                </button>
                <button className="row" onClick={() => open('cases')}>
                  Case files
                </button>
                <button className="row" onClick={() => change(index)}>
                  Return to scene entrance
                </button>
                <button className="row" onClick={home}>
                  Return to title
                </button>
              </>
            )}
            {modal === 'cases' && (
              <>
                <h2>Case files</h2>
                <CaseList records={records} select={change} />
              </>
            )}
            {modal === 'controls' && (
              <>
                <h2>Field guide</h2>
                {controls.map((s) => (
                  <p key={s}>{s}</p>
                ))}
                <p>
                  Follow gold markers with Mira. Switch to Pip to uncover
                  turquoise tracks. A floating gold ring marks a hidden secret
                  in each district.
                </p>
                <button className="gold" onClick={() => pad(!touch)}>
                  {touch ? 'Hide' : 'Show'} touch controls
                </button>
              </>
            )}
          </article>
        </div>
      )}
    </main>
  )
}
