import { useEffect, useRef, useState, lazy, Suspense } from 'react'
import { bark } from './score'
const Pip = lazy(() => import('./Pip'))
const steps = [
  [10, 85],
  [32, 56],
  [60, 74],
  [84, 36],
]
export default function Garden({ save, patch, note, calm }: any) {
  const [fallback, flat] = useState(false)
  const stage = save.trail
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!calm)
      el.animate([{ transform: 'scale(1.07)' }, { transform: 'scale(1)' }], {
        duration: 1600,
        easing: 'ease-out',
      })
  }, [calm])
  // The controls live outside the renderer so all letters stay reachable
  // without a GPU and by keyboard.
  return (
    <div className="garden">
      <div className="panorama" ref={ref} />
      <svg
        className="track"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M10 85Q13 54 32 56C44 56 46 75 60 74S74 38 84 36"
          stroke="#fff3b4"
          fill="none"
          strokeWidth=".8"
          strokeLinecap="round"
          strokeDasharray=".6 3.2"
        />
      </svg>
      <div
        className="guide"
        style={{ left: steps[stage][0] + '%', top: steps[stage][1] + '%' }}
      >
        {fallback || !window.WebGL2RenderingContext ? (
          <span>🐾</span>
        ) : (
          <Suspense fallback={<span>🐾</span>}>
            <Pip style={save.style} calm={calm} fallback={() => flat(true)} />
          </Suspense>
        )}
      </div>
      {steps.slice(1).map(([x, y], i) => (
        <button
          key={i}
          aria-label={'Paw print ' + (i + 1)}
          className={stage === i ? 'next' : ''}
          style={{ left: x + '%', top: y + '%' }}
          disabled={stage !== i}
          onClick={() => {
            patch({ trail: i + 1 })
            note(740)
            if (save.sound) bark(save.effects)
          }}
        >
          {stage > i ? (
            '✉'
          ) : (
            <svg
              width="26"
              height="26"
              fill="currentColor"
              viewBox="0 0 32 32"
              aria-hidden="true"
            >
              <ellipse cx="5" cy="13" rx="3" ry="4" />
              <ellipse cx="12" cy="7" rx="3.3" ry="4.6" />
              <ellipse cx="21" cy="7" rx="3.3" ry="4.6" />
              <ellipse cx="28" cy="14" rx="3" ry="4" />
              <path d="M16 14C11 14 3 23 7 28Q9 31 16 28Q28 32 26 24Q22 14 16 14" />
            </svg>
          )}
        </button>
      ))}
    </div>
  )
}
