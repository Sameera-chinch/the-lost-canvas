import { Butterfly, LockedBook } from './lock'
import Detective, { CaseMenu } from './Detective'
import {loadCases} from './cases'
import {
  BirthdayIntro,
  Finale,
  Stop,
  stops,
  missions,
  interactions,
} from './birthday'
import React, { useState, useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import World, { control, keys, moveCamera } from './world'
import { Puzzle } from './puzzles'
import './style.css'
const chapters = [
  'The Golden Glade',
  'Library of Whispers',
  'The Singing Grove',
  'Moonlit Mystery',
  'The Stray Stars',
  'The Friendship Garden',
  'Beyond the Sketchbook',
]
const story = [
  'A blank page swallowed the last butterfly. Draw its wings to bring the path back to life.',
  'A gust scattered the library. Put the story back in order to uncover the next page.',
  'The trees remember a melody. Catch its falling notes to wake the grove.',
  'Someone stole a page by moonlight. Follow the ink and identify the visitor.',
  'Three puppies are lost among the stars. Pip can lead them home before the trail fades.',
  'The last page needs two paw prints. Help Mira and Pip find each other.',
]
const challenges = [
  'Wings of light',
  'The jumbled shelf',
  'The firefly waltz',
  'The missing page',
  'A trail of paws',
  'Side by side',
]
const defaults = {
  skin: '#efab79',
  hair: '#452720',
  dress: '#f6801c',
  ribbon: '#e13d39',
  coat: '#b8612c',
  collar: '#202233',
}
const choices = {
  skin: ['#ffd5b0', '#efab79', '#b76c46', '#743e2c'],
  hair: ['#241b1d', '#452720', '#a44624', '#e7aa4a'],
  dress: ['#f6801c', '#d74263', '#149a91', '#9170dc'],
  ribbon: ['#e13d39', '#ffcc55', '#fbebda', '#11665a'],
  coat: ['#b8612c', '#f6cb81', '#462920', '#fff2dc'],
  collar: ['#202233', '#2b899f', '#df293c', '#ffa500'],
}

const icons = {
  sound: 'M3 9H7L12 5V19L7 15H3Z M16 8Q20 12 16 16 M19 5Q26 12 19 19',
  mute: 'M3 9H7L12 5V19L7 15H3Z M16 9L22 15M22 9L16 15',
  book: 'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',
  shirt: 'M8 4Q12 10 16 4L22 7L19 12L17 11V21H7V11L5 12L2 7Z',
  pause: 'M8 5V19M16 5V19',
  close: 'M6 6L18 18M18 6L6 18',
  play: 'M7 4L20 12L7 20Z',
  help: 'M9 8A3.2 3.2 0 1 1 14 11Q12 12 12 14M12 18V18.3 M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12',
}
function Icon({ id }) {
  return (
    <svg className="icon" viewBox="0 0 24 24">
      <path
        d={icons[id]}
        fill={id === 'play' ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={id === 'pause' ? 4 : 1.65}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
function Crest() {
  return (
    <div className="crest">
      <i />
      <svg viewBox="0 0 70 54">
        <path
          fill="currentColor"
          d="M34 28C26 11 12 6 3 5C2 22 13 31 24 31C6 34 19 54 29 42L34 34Q35 51 36 34L41 42C51 54 64 34 46 31C57 31 68 22 67 5C58 6 44 11 36 28Q35 23 34 28"
        />
        <path
          d="M35 33Q35 13 25 11M35 33Q35 13 45 11"
          fill="none"
          stroke="currentColor"
        />
      </svg>
      <i />
    </div>
  )
}
let ctx, timer
function tone(freq, len = 0.65, volume = 0.075) {
  if (!ctx || ctx.state !== 'running') return
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime
  o.frequency.value = freq
  o.connect(g)
  g.connect(ctx.destination)
  g.gain.setValueAtTime(0, t)
  g.gain.linearRampToValueAtTime(volume, t + 0.034)
  g.gain.exponentialRampToValueAtTime(0.0001, t + len)
  o.start()
  o.stop(t + len)
}
function music(on, finale = false) {
  clearInterval(timer)
  if (!on) {
    ctx?.suspend()
    return
  }
  ctx ??= new AudioContext()
  ctx.resume()
  let i = 0
  function beat() {
    const bass = [146.83, 116.54, 174.61, 130.81][Math.floor(i / 8) % 4]
    if (i % 8 === 0) {
      tone(bass, 4, 0.085)
      tone(bass * 1.5, 3, 0.04)
    }
    if (i % 4 !== 3 || finale)
      tone(bass * [2, 3, 4, 5, 4, 3, 2, 3][i % 8], 2, 0.038)
    if (finale)
      tone([587, 659, 698, 880, 1046, 880, 784, 698][i % 8], 1.4, 0.044)
    i++
  }
  beat()
  timer = setInterval(beat, finale ? 350 : 516)
}
const actions = {
  ' ': 'jump',
  f: 'flip',
  c: 'crouch',
  b: 'dance',
  e: 'use',
  q: 'switch',
  x: 'stop',
  v: 'stay',
  g: 'follow',
  r: 'climb',
}
const blank = (index) => ({
  index,
  stage: 0,
  paws: 0,
  cinematic: index === 7,
  who: 0,
  solved: false,
  wait: false,
  found: false,
})
function Editions() {
  const [gift, change] = useState(null)
  function switchBook(next) {
    if (ctx) music(false)
    control.reset()
    change(next)
  }
  return (
    <App key={gift ? 'gift' : 'main'} gift={gift} switchBook={switchBook} />
  )
}
function App({ gift, switchBook }) {
  const recipient = gift?.name || GIFT
  const [investigation, investigate] = useState(null)
  const campaign = recipient ? null : loadCases()
  function beginCase(index){
    control.reset()
    open('')
    investigate(index)
    if(!read().muted){music(true);sound(true)}
  }
  const save = recipient ? 'gift-v1' : 'glade-v1'
  const read = () => JSON.parse(localStorage.getItem(save) || '{}')
  const [style, wear] = useState(() => read().style || gift?.style || defaults),
    [game, set] = useState(blank(gift ? 7 : 0)),
    [playing, play] = useState(!!gift),
    [panel, open] = useState(''),
    [hud, show] = useState('intro'),
    [audio, sound] = useState(false),
    [touch, pad] = useState(matchMedia('(pointer:coarse)').matches),
    [epoch, reset] = useState(0)
  const unlocked = read().unlocked || 0,
    chapter = game.index,
    birthday = chapter === 7,
    end = chapter === 6 || chapter === 8,
    drag = useRef(null)
  function persist(obj) {
    localStorage.setItem(save, JSON.stringify({ ...read(), ...obj }))
  }
  function start(index) {
    control.reset()
    show('intro')
    set(blank(index))
    play(true)
    open('')
    reset((e) => e + 1)
    if (!audio && !playing && !read().muted) {
      sound(true)
      music(true, index === 6 || index === 8)
    } else if (audio) music(true, index === 6 || index === 8)
  }
  function enter() {
    control.reset()
    set((g) => ({ ...g, cinematic: false }))
    if (!audio && !read().muted) {
      sound(true)
      music(true)
    }
  }
  function playTune(notes) {
    clearInterval(timer)
    ctx ??= new AudioContext()
    ctx.resume()
    let i = 0
    timer = setInterval(() => {
      tone(notes[i], 1.2, 0.1)
      if (i % 2 === 0) tone(notes[i] / 2, 1.5, 0.046)
      if (++i === notes.length) clearInterval(timer)
    }, 325)
  }
  function finishStop() {
    show('')
    tone(784)
    if (game.stage === 4) {
      start(8)
      return
    }
    set((g) => ({
      ...g,
      stage: g.stage + 1,
      who: g.stage === 2 ? 1 : g.who,
      wait: false,
    }))
    open('')
  }
  function notify(event, val) {
    if (event === 'enter') enter()
    if (event === 'station') open('station')
    if (event === 'paw') {
      tone([523, 659, 784][game.paws])
      set((g) => ({ ...g, paws: Math.min(3, g.paws + 1) }))
    }
    if (event === 'hud') show(val)
    if (event === 'switch') set((g) => ({ ...g, who: 1 - g.who, wait: false }))
    if (event === 'stay' || event === 'follow')
      set((g) => ({ ...g, wait: event === 'stay' }))
    if (event === 'secret') {
      set((g) => ({ ...g, found: true }))
      open('secret')
      tone(880)
    }
    if (event === 'puzzle') {
      if (chapter === 2) clearInterval(timer)
      open('puzzle')
    }
    if (event === 'exit') {
      persist({ unlocked: Math.max(unlocked, chapter + 1) })
      open('clear')
      tone(784)
    }
  }
  function win() {
    if (chapter === 2 && audio) music(true)
    set((g) => ({ ...g, solved: true }))
    open('reward')
    tone(523)
    setTimeout(() => tone(784), 180)
    setTimeout(() => tone(1046), 360)
  }
  function close() {
    if (panel === 'puzzle' && chapter === 2 && audio) music(true)
    if (panel === 'clear') {
      start(chapter + 1)
      return
    }
    open('')
  }
  function home() {
    play(false)
    open('')
    control.reset()
    if (audio) music(true)
  }
  useEffect(() => {
    if (investigation !== null) return
    keys.clear()
    control.joy = [0, 0]
    control.act = ''
    function down(e) {
      const k = e.key.toLowerCase()
      if (e.repeat) {
        if (playing && !panel && ['w', 'a', 's', 'd', 'shift', 'r'].includes(k))
          keys.add(k)
        return
      }
      if (k === 'escape') {
        if (panel) close()
        else if (playing) open('pause')
        return
      }
      if (!playing || panel) return
      keys.add(k)
      if (actions[k]) {
        e.preventDefault()
        control.act = actions[k]
      }
    }
    function up(e) {
      keys.delete(e.key.toLowerCase())
    }
    function blur() {
      keys.clear()
      control.joy = [0, 0]
      if (playing && !panel && !end) open('pause')
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [playing, panel, chapter, investigation])
  const prompts = {
    secret: 'Collect memory',
    puzzle: 'Open sketchbook',
    exit: 'Enter the light',
    intro: 'Skip scene',
    station: interactions[game.stage],
  }
  const memory = (gift?.memories || MEMORIES)[chapter]
  const camera = {
    onPointerDown: (e) => {
      drag.current = [e.clientX, e.clientY]
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e) => {
      if (drag.current) {
        moveCamera(e.clientX - drag.current[0], e.clientY - drag.current[1])
        drag.current = [e.clientX, e.clientY]
      }
    },
    onPointerUp: () => (drag.current = null),
    onPointerCancel: () => (drag.current = null),
    onWheel: (e) =>
      (control.zoom = Math.max(
        1.6,
        Math.min(8, control.zoom + e.deltaY * 0.005),
      )),
  }
  const toggle = (
    <button
      className="round"
      aria-label={audio ? 'Mute' : 'Enable music'}
      onClick={() => {
        music(!audio, end && playing)
        sound(!audio)
        persist({ muted: audio })
      }}
    >
      <Icon id={audio ? 'sound' : 'mute'} />
    </button>
  )
  if (!recipient && investigation !== null) return (
    <Detective start={investigation} style={style} Pad={Pad} Icon={Icon}
      camera={camera} inputs={actions} tone={tone} music={music} hush={()=>{clearInterval(timer);ctx??=new AudioContext();ctx.resume()}}
      initialSound={audio} onSound={on=>{sound(on);persist({muted:!on})}}
      touch={touch} pad={pad}
      home={()=>{investigate(null);if(audio)music(true)}}/>
  )
  return (
    <main>
      {!playing && (
        <div className={gift ? 'cover enchanted' : 'cover'}>
          <div className="painting" />
          <div className="shade" />
          {Array.from({ length: 58 }, (_, i) => (
            <em
              key={i}
              style={{
                left: ((i * 73) % 101) + '%',
                top: ((i * 47) % 99) + '%',
                animationDelay: -i * 0.57 + 's',
                width: (i % 4) + 1 + 'px',
              }}
            />
          ))}
          {gift && (
            <button className="relock" onClick={() => switchBook(null)}>
              Lock sketchbook
            </button>
          )}
          {recipient && (
            <button className="secret-replay" onClick={() => start(7)}>
              ✦ Secret Birthday Chapter
            </button>
          )}
          <section className="title">
            {location.protocol.startsWith('http') && !recipient ? (
              <Butterfly chime={tone} reveal={() => open('locked')}>
                <Crest />
              </Butterfly>
            ) : (
              <Crest />
            )}
            <h1>
              The Lost
              <br />
              <span>Canvas</span>
            </h1>
            <div className="subtitle">
              {gift
                ? 'A birthday adventure for ' + recipient
                : 'Beyond the Sketchbook'}
            </div>
            <button
              className="gold begin"
              onClick={() => campaign ? beginCase(campaign.index) : start(Math.min(6, unlocked))}
            >
              <Icon id="play" />
              {campaign ? (campaign.records.some(r=>Object.keys(r).length) ? 'Continue investigation' : 'Begin investigation') : unlocked ? 'Continue journey' : 'Begin adventure'}
            </button>
            <div className="links">
              <button onClick={() => open('chapters')}>
                <Icon id="book" />
                {campaign ? 'Detective Journal' : 'Chapters'}
              </button>
              <b />
              <button
                onClick={() => {
                  control.reset()
                  open('wardrobe')
                }}
              >
                <Icon id="shirt" />
                Wardrobe
              </button>
            </div>
            {location.protocol.startsWith('http') && !recipient && (
              <p className="gateway-hint">
                {matchMedia('(pointer: coarse)').matches ? 'Tap' : 'Click'} the glowing butterfly{' '}
                <strong>5 times</strong> to open the birthday gateway.
              </p>
            )}
          </section>
        </div>
      )}
      {playing && (
        <>
          <div className="world" key={epoch} {...camera}>
            <World
              key={epoch}
              style={style}
              game={{ ...game, paused: !!panel }}
              notify={notify}
            />
          </div>
          {birthday && game.cinematic && !panel && (
            <BirthdayIntro enter={enter} />
          )}
          {!panel &&
            !game.cinematic &&
            !end &&
            (hud === 'intro' && !birthday ? (
              <div className="intro">
                <small>Chapter 0{chapter + 1}</small>
                <h2>{chapters[chapter]}</h2>
                <p>{story[chapter]}</p>
              </div>
            ) : (
              <>
                <div className="quest">
                  <small>
                    {birthday ? stops[game.stage] : chapters[chapter]}
                  </small>
                  <div>
                    {birthday
                      ? game.stage === 3 && game.paws === 3
                        ? 'Unwrap Pip’s treasure'
                        : missions[game.stage]
                      : game.solved
                        ? 'Climb the steps to the portal'
                        : 'Find the glowing sketchbook'}
                  </div>
                  <span>
                    {game.who ? 'Pip' : 'Mira'} ·{' '}
                    {game.wait ? 'Companion waiting' : 'Together'}
                    {birthday &&
                      (game.stage === 3
                        ? ' · ' + game.paws + '/3 prints'
                        : ' · ' + (game.stage + 1) + '/5')}
                  </span>
                </div>
                {hud.includes('|') && (
                  <div className="compass">
                    <strong
                      style={{
                        transform:
                          'rotate(' + Number(hud.split('|')[1]) / 10 + 'rad)',
                      }}
                    >
                      ↑
                    </strong>
                    {hud.split('|')[0]} m
                  </div>
                )}
                {touch ? (
                  <Pad />
                ) : (
                  <div className="tips">
                    WASD &nbsp; Move　 Shift &nbsp; Run　 Space &nbsp; Jump　 R
                    &nbsp; Climb　 Q &nbsp; Switch　 Drag &nbsp; Look
                  </div>
                )}
              </>
            ))}
          {!panel &&
            !end &&
            !game.cinematic &&
            prompts[hud] &&
            !(birthday && hud === 'intro') && (
              <button
                className="gold prompt"
                onClick={() => (control.act = 'use')}
              >
                E　{prompts[hud]}
              </button>
            )}
          {chapter === 8 && (
            <Finale name={recipient} home={home} paused={!!panel} />
          )}
          {chapter === 6 && !panel && (
            <div className="ending">
              <Crest />
              <h2>
                {recipient
                  ? 'Happy Birthday, ' + recipient + '!'
                  : 'The canvas lives again'}
              </h2>
              <p>
                {recipient
                  ? 'May your next adventure be as bright as the light you bring.'
                  : 'Together, Mira and Pip painted a way home.'}
              </p>
              <button onClick={home}>Return to title</button>
            </div>
          )}
        </>
      )}
      {!panel && (
        <nav>
          {toggle}
          <button
            className="round"
            aria-label="Controls"
            onClick={() => open('help')}
          >
            <Icon id="help" />
          </button>
          {playing && (
            <button
              className="round"
              aria-label="Pause"
              onClick={() => open('pause')}
            >
              <Icon id="pause" />
            </button>
          )}
        </nav>
      )}
      {panel && (
        <div className="modal">
          <article className={panel}>
            <button className="close" aria-label="Close" onClick={close}>
              <Icon id="close" />
            </button>
            <small>The Lost Canvas</small>
            {panel === 'station' && (
              <Stop
                stage={game.stage}
                memories={gift?.memories || MEMORIES}
                finish={finishStop}
                tone={tone}
                playTune={playTune}
                stopTune={() => music(audio)}
              />
            )}
            {panel === 'locked' && (
              <LockedBook unlock={(data) => switchBook({ ...data, style })} />
            )}
            {panel === 'wardrobe' && (
              <>
                <h2>Wardrobe</h2>
                <div className="closet">
                  <div {...camera}>
                    <World preview style={style} game={game} />
                  </div>
                  <section>
                    {Object.entries(choices).map(([k, list]) => (
                      <div className="colors" key={k}>
                        {k}
                        {list.map((c) => (
                          <button
                            aria-label={k + ' ' + c}
                            key={c}
                            style={{ background: c }}
                            className={style[k] === c ? 'selected' : ''}
                            onClick={() => {
                              const next = { ...style, [k]: c }
                              wear(next)
                              persist({ style: next })
                            }}
                          />
                        ))}
                      </div>
                    ))}
                  </section>
                </div>
                <button className="gold" onClick={close}>
                  Done
                </button>
              </>
            )}
            {panel === 'chapters' && campaign && <CaseMenu choose={beginCase}/>}
            {panel === 'chapters' && !campaign && (
              <>
                <h2>Chapters</h2>
                {chapters.slice(0, 6).map((c, i) => (
                  <button
                    className="row"
                    disabled={i > unlocked}
                    key={c}
                    onClick={() => start(i)}
                  >
                    0{i + 1}　{c}
                    <span>{i > unlocked ? 'Locked' : 'Play'}</span>
                  </button>
                ))}
              </>
            )}
            {panel === 'help' && (
              <>
                <h2>Controls</h2>
                <div className="guide">
                  {[
                    'Move / run|W A S D / Shift',
                    'Look / zoom|Drag or arrows / scroll',
                    'Jump / flip|Space / F',
                    'Climb|Move forward + R',
                    'Crouch / dance|C / B',
                    'Interact / stop|E / X',
                    'Switch hero|Q',
                    'Stay / follow|V / G',
                    'Pause|Esc',
                  ].map((row) => (
                    <div key={row}>
                      {row.split('|')[0]}
                      <span>{row.split('|')[1]}</span>
                    </div>
                  ))}
                </div>
                <button className="gold" onClick={() => pad(!touch)}>
                  {touch ? 'Hide' : 'Show'} touch controls
                </button>
              </>
            )}
            {panel === 'pause' && (
              <>
                <h2>Paused</h2>
                <button className="gold" onClick={close}>
                  Resume
                </button>
                <button
                  className="row"
                  onClick={() => start(chapter === 8 ? 7 : chapter)}
                >
                  Restart chapter
                </button>
                <button className="row" onClick={home}>
                  Return to title
                </button>
              </>
            )}
            {panel === 'secret' && (
              <>
                <h2>Memory crystal</h2>
                {memory?.photo && <img src={memory.photo} />}
                <p>
                  {memory?.text || 'A little light to carry on your journey.'}
                </p>
                <button onClick={close}>Keep exploring</button>
              </>
            )}
            {panel === 'puzzle' && (
              <>
                <h2>{challenges[chapter]}</h2>
                <Puzzle index={chapter} win={win} tone={tone} />
              </>
            )}
            {panel === 'reward' && (
              <>
                <Crest />
                <h2>
                  {
                    [
                      'Wings restored',
                      'The story unfolds',
                      'The forest sings',
                      'The jay returns the page',
                      'Three puppies safe',
                      'Two hearts reunited',
                    ][chapter]
                  }
                </h2>
                <p>
                  You earned the{' '}
                  {
                    ['butterfly', 'oak', 'song', 'moon', 'paw', 'heart'][
                      chapter
                    ]
                  }{' '}
                  charm. Follow the arrow to the golden arch. Walk into the
                  steps while holding R, or jump up each ledge.
                </p>
                <button className="gold" onClick={close}>
                  Follow the light
                </button>
              </>
            )}
            {panel === 'clear' && (
              <>
                <Crest />
                <h2>Page restored</h2>
                <p>{chapters[chapter + 1]} awaits.</p>
                <button className="gold" onClick={close}>
                  Turn the page
                </button>
              </>
            )}
          </article>
        </div>
      )}
    </main>
  )
}
function Pad() {
  function steer(e) {
    const b = e.currentTarget.getBoundingClientRect()
    control.joy = [
      ((e.clientX - b.x) / b.width) * 2 - 1,
      ((e.clientY - b.y) / b.height) * 2 - 1,
    ]
  }
  function release() {
    control.joy = [0, 0]
  }
  return (
    <>
      <div
        className="stick"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          steer(e)
        }}
        onPointerMove={(e) => {
          if (e.buttons) steer(e)
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        Move
      </div>
      <div className="pad">
        {[
          'run',
          'jump',
          'climb',
          'flip',
          'crouch',
          'dance',
          'stop',
          'switch',
          'stay',
          'follow',
        ].map((k) => (
          <button
            key={k}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              if (k === 'run' || k === 'climb')
                keys.add(k === 'run' ? 'shift' : 'r')
              control.act = k
            }}
            onLostPointerCapture={() =>
              keys.delete(k === 'run' ? 'shift' : 'r')
            }
          >
            {k}
          </button>
        ))}
      </div>
    </>
  )
}
createRoot(document.getElementById('root')).render(<Editions />)
