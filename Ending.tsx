import React, { useState, useEffect, useRef } from 'react'
import { copy } from './story'
import { Candles } from './birthday'

type Letter = {
  from?: string
  text?: string
  photo?: string
  voice?: string
  transcript?: string
  doodle?: string
  question?: string
  answer?: string
}
function LetterPage({ item, calm }: { item: Letter; calm: boolean }) {
  const [opened, breakSeal] = useState(false),
    [answered, solve] = useState(!item.question),
    [wrong, warn] = useState(false)
  const [length, write] = useState(0)
  const start = useRef(0),
    text = item.text || 'This page is waiting for a letter.'
  useEffect(() => {
    if (!opened || length >= text.length || calm) return
    const timer = setTimeout(() => write(length + 1), 36)
    return () => clearTimeout(timer)
  }, [opened, length, calm, text])
  if (!answered)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const guess = String(new FormData(e.currentTarget).get('guess'))
            .trim()
            .toLowerCase()
          if (guess && guess === item.answer?.trim().toLowerCase()) solve(true)
          else warn(true)
        }}
      >
        <label>
          To unlock this letter, solve this…<p>{item.question}</p>
          <input name="guess" type="text" required />
        </label>
        {wrong && <p role="alert">Try another answer, says Pip.</p>}
        <button className="gold">Check answer</button>
      </form>
    )
  if (!opened)
    return (
      <div className="envelope">
        <button
          aria-label="Break seal"
          onPointerDown={(e) => {
            start.current = e.clientX
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerMove={(e) => {
            if (e.buttons && Math.abs(e.clientX - start.current) > 35)
              breakSeal(true)
          }}
          onClick={() => breakSeal(true)}
        >
          ✦
        </button>
        <p>Slide or tap the seal</p>
      </div>
    )
  return (
    <article className="letter">
      <button onClick={() => write(text.length)} aria-label={text}>
        {calm ? text : text.slice(0, length)}
      </button>
      {item.photo && <img alt="A memory from your friend" src={item.photo} />}
      {item.doodle && <p>{item.doodle}</p>}
      {item.voice && item.transcript && (
        <>
          <audio controls src={item.voice} />
          <details>
            <summary>Transcript</summary>
            {item.transcript}
          </details>
        </>
      )}
      <p>— {item.from || 'Your friend'}</p>
    </article>
  )
}
function Wish({ finish }: any) {
  const timer = useRef<number>(0)
  const cancel = () => {
    clearTimeout(timer.current)
    timer.current = 0
  }
  const start = () => {
    if (!timer.current && !document.hidden)
      timer.current = window.setTimeout(finish, 1500)
  }
  useEffect(() => {
    document.addEventListener('visibilitychange', cancel)
    return () => {
      document.removeEventListener('visibilitychange', cancel)
      cancel()
    }
  }, [])
  return (
    <>
      <h2>Make a wish</h2>
      <p>Hold for a moment, until the lights rise.</p>
      <button
        className="gold wish"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          start()
        }}
        onPointerUp={cancel}
        onPointerCancel={cancel}
        onBlur={cancel}
        onKeyDown={(e) => {
          if (['Enter', ' '].includes(e.key)) start()
        }}
        onKeyUp={cancel}
      >
        Hold to wish
      </button>
    </>
  )
}
import { Painting, tones } from './Painting'
import Garden from './Garden'
import { Folio } from './Folio'
async function poster(gift: any, style: any) {
  const c = document.createElement('canvas')
  c.width = 2400
  c.height = 2160
  const g = c.getContext('2d')!,
    image = new Image()
  image.src = '/lanterns.webp'
  await Promise.all([image.decode(), document.fonts.ready])
  g.fillStyle = '#fff5df'
  g.fillRect(0, 0, c.width, c.height)
  g.save()
  g.translate(72, 72)
  g.scale(2256 / 1536, 2256 / 1536)
  g.drawImage(image, 0, 0)
  g.globalCompositeOperation = 'color'
  for (const { path, color, opacity } of tones(style, true)) {
    g.globalAlpha = opacity
    g.fillStyle = color
    g.fill(new Path2D(path), 'evenodd')
  }
  g.restore()
  g.strokeStyle = '#b58436'
  g.lineWidth = 3
  g.strokeRect(40, 40, c.width - 80, c.height - 80)
  g.textAlign = 'center'
  g.fillStyle = '#133932'
  g.font = '600 141px "Cormorant Garamond"'
  g.fillText('Happy birthday, ' + gift.name, 1200, 1770, 2180)
  g.font = '500 81px Caveat'
  g.fillText(copy.home, 1200, 1900, 2180)
  g.font = '38px Inter'
  g.fillStyle = '#734f26'
  g.fillText(
    'T H E   L O S T   C A N V A S     ✦     ' +
      (gift.date || new Date().toLocaleDateString()),
    1200,
    2040,
    2120,
  )
  const a = document.createElement('a')
  a.download = 'my-canvas.png'
  const blob = await new Promise<Blob | null>((resolve) => c.toBlob(resolve))
  if (!blob) throw Error('PNG unavailable')
  a.href = URL.createObjectURL(blob)
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
export default function Ending({
  panel,
  open,
  gift,
  restored,
  save,
  patch,
  note,
  home,
  calm,
}: any) {
  const [index, select] = useState(-1),
    [error, warn] = useState(false)
  // The authenticated shortcut also allows returning readers on a new device.
  const total = (gift ? 5 : restored) + save.trail
  useEffect(() => {
    if (gift) {
      const image = new Image()
      image.src = '/lanterns.webp'
    }
  }, [gift])
  const portrait = (
    <div className="portrait">
      <Painting ending style={save.style} />
      {gift.portrait && (
        <img className="cameo" src={gift.portrait} alt={gift.name} />
      )}
    </div>
  )
  if (panel === 'Letters')
    return (
      <>
        <small>✦ Eight friends, eight secrets ✦</small>
        <h2>{index < 0 ? 'Letters' : 'Letter ' + (index + 1)}</h2>
        {index < 0 ? (
          <>
            <div className="shelf">
              {Array.from({ length: 8 }, (_, i) => (
                <button
                  key={i}
                  disabled={i >= total || !gift}
                  onClick={() => select(i)}
                >
                  <span>✉</span>
                  <small>
                    {gift?.letters?.[i]?.from || 'Letter ' + (i + 1)}
                  </small>
                </button>
              ))}
            </div>
            <p>{total} / 8 pages found</p>
            {!gift && (
              <p>
                Restore five worlds and unlock the last page to read your
                letters.
              </p>
            )}
          </>
        ) : (
          <>
            <LetterPage item={gift?.letters?.[index] || {}} calm={calm} />
            <button onClick={() => select(-1)}>All letters</button>
          </>
        )}
        <button
          className="gold"
          onClick={() => open(gift ? 'Trail' : 'Worlds')}
        >
          {gift ? 'Follow Pip' : 'Worlds'}
        </button>
      </>
    )
  if (panel === 'Trail')
    return (
      <>
        <small>✦ Eight friends, eight secrets ✦</small>
        <h2>The Friendship Garden</h2>
        <p>
          {save.trail === 3
            ? 'Eight letters, all in your hands.'
            : (gift.nickname || gift.name) +
              ', follow Pip’s golden paw prints to collect the last three letters.'}
        </p>
        <Garden {...{ save, patch, note, calm }} />
        <p>
          <button onClick={() => open('Letters')}>
            Read letters · {total}/8
          </button>
        </p>
        {save.trail >= 3 && (
          <button className="gold" onClick={() => open('Book')}>
            Turn the last page
          </button>
        )}
      </>
    )
  if (panel === 'Book')
    return (
      <>
        <Folio name={gift.name} calm={calm} note={note}>
          <div className="sky">
            <h2>{gift.name}</h2>
            {portrait}
          </div>
          <p className="quote">{copy.ending}</p>
          <button className="gold" onClick={() => open('Candles')}>
            Light the candles
          </button>
        </Folio>
      </>
    )
  if (panel === 'Candles')
    return (
      <>
        <h2>Five wishes</h2>
        <Candles tone={note} finish={() => open('Wish')} />
      </>
    )
  if (panel === 'Wish')
    return (
      <Wish
        finish={() => {
          open('Closing')
          note(1046)
        }}
      />
    )
  return (
    <>
      <div className="lanterns">
        {Array.from({ length: 14 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 23) % 99) + '%',
              animationDelay: i * 0.2 + 's',
            }}
          />
        ))}
      </div>
      <h2 className="happy">Happy birthday, {gift.name}</h2>
      {portrait}
      <p className="quote">{copy.home}</p>
      <button
        className="gold"
        onClick={() => poster(gift, save.style).catch(() => warn(true))}
      >
        Download your canvas
      </button>
      {error && (
        <p role="alert">
          The canvas couldn’t be saved. Try a screenshot instead.
        </p>
      )}
      <div className="row">
        <button onClick={() => open('Letters')}>Read your eight letters</button>
        <button onClick={() => open('Worlds')}>Replay the games</button>
        <button onClick={home}>Return to the title</button>
      </div>
    </>
  )
}
