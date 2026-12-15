import React, { useRef, useState, useEffect } from 'react'

export function Butterfly({ children, reveal, chime }) {
  const [taps, count] = useState(0)
  return (
    <button
      type="button"
      className="butterfly"
      aria-label="Golden butterfly"
      onClick={() => {
        chime([523, 659, 784, 988, 1046][taps])
        if (taps === 4) {
          count(0)
          reveal()
        } else count(taps + 1)
      }}
    >
      {children}
      {taps > 0 && (
        <span className="sparks" key={taps}>
          {'✦'.repeat(taps)}
        </span>
      )}
    </button>
  )
}

export function LockedBook({ unlock }) {
  const [clue, reveal] = useState(0)
  const [shown, show] = useState(0)
  const misses = useRef(0)
  const [until, cool] = useState(0)
  useEffect(() => {
    if (!until) return
    const id = setTimeout(() => {
      cool(0)
      message('')
    }, until * 1000)
    return () => clearTimeout(id)
  }, [until])
  const hints = [
    'Think of the person who sent you this book.',
    'Pip is looking for a first name.',
    'Try the spelling your friend uses, including capitals.',
  ]
  const replies = [
    'Pip tried that one too. The book sneezed!',
    'The butterflies voted. They’d like another guess.',
    'Almost a spell! Check the capital letter at the start.',
  ]
  const [busy, setBusy] = useState(false)
  const [error, message] = useState('')
  const controller = useRef(null)
  const field = useRef(null)
  useEffect(() => () => controller.current?.abort(), [])
  async function submit(e) {
    e.preventDefault()
    if (busy || until) return
    const password = field.current.value.trim()
    if (!password) return
    const request = new AbortController()
    controller.current = request
    let timedOut = false
    const timer = setTimeout(() => {
      timedOut = true
      request.abort()
    }, 12000)
    setBusy(true)
    message('')
    try {
      const response = await fetch('/api/sketchbook', {
        method: 'POST',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
        signal: request.signal,
      })
      if (
        response.status === 429 ||
        (response.status === 401 && misses.current % 3 === 2)
      ) {
        misses.current++
        const wait = Number(response.headers.get('Retry-After')) || 10
        cool(wait)
        message('Pip needs a breather. Try again in ' + wait + ' seconds.')
        return
      }
      if (response.status === 401) {
        field.current.value = ''
        field.current.focus()
        message(replies[misses.current++ % replies.length] + ' Try again.')
        return
      }
      if (response.status === 503) {
        message(
          'The last page hasn’t been sealed yet. Your progress is safe in this tab.',
        )
        return
      }
      if (!response.ok) throw Error()
      const data = await response.json()
      if (!data.name) throw Error()
      if (!request.signal.aborted) unlock(data)
    } catch {
      if (timedOut || !request.signal.aborted)
        message(
          'The sketchbook is out of reach. Check your connection and try again.',
        )
    } finally {
      clearTimeout(timer)
      if (timedOut || !request.signal.aborted) setBusy(false)
    }
  }
  return (
    <form onSubmit={submit}>
      <svg
        className="lock-art"
        viewBox="0 0 120 94"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      >
        <path d="M60 27Q40 12 9 19V76Q36 69 60 84Q84 69 111 76V19Q80 12 60 27ZM60 27V84M17 13Q44 8 60 22Q76 8 103 13" />
        <path d="M51 44V38a9 9 0 1 1 18 0V44" strokeWidth="4" />
        <rect x="44" y="43" width="32" height="26" rx="6" fill="#f9d58e" />
        <circle cx="60" cy="54" r="4" fill="#573111" stroke="none" />
        <path d="M60 54V62" stroke="#573111" strokeWidth="3" />
      </svg>
      <h2>The last page</h2>
      <p>
        <label htmlFor="friend-answer">Who's your best friend?</label>
      </p>
      <input
        ref={field}
        id="friend-answer"
        type="password"
        placeholder="Enter their name"
        spellCheck={false}
        autoCorrect="off"
        autoFocus
        autoComplete="off"
        maxLength={128}
        required
      />
      <div role="alert">{error}</div>
      <div className="clues" aria-label="Sketchbook clues">
        {['🦋', '🐾', '📖'].map((icon, i) => (
          <button
            key={icon}
            type="button"
            aria-label={
              ['Butterfly clue', 'Paw print clue', 'Sketchbook clue'][i]
            }
            disabled={i > clue}
            aria-pressed={i === shown - 1}
            onClick={() => {
              reveal(Math.max(clue, i + 1))
              show(i + 1)
            }}
          >
            {icon}
          </button>
        ))}
      </div>
      <p className="whisper" aria-live="polite">
        {clue ? hints[shown - 1] : 'Need a clue? Follow the butterfly.'}
      </p>
      <button className="gold" disabled={busy || !!until}>
        {busy ? 'Opening…' : 'Unlock sketchbook'}
      </button>
    </form>
  )
}
