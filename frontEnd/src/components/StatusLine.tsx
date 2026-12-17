import { useEffect, useState } from 'react'

// The API answers in one response, so these phases follow the pipeline's order
// (retrieve, then read, then write) on a timer rather than live progress.
const PHASES = [
  { at: 0, text: 'Searching the docs' },
  { at: 1800, text: 'Reading retrieved pages' },
  { at: 4500, text: 'Writing the answer' },
]

export function StatusLine() {
  const [phase, setPhase] = useState(0)
  useEffect(() => {
    const timers = PHASES.slice(1).map((p, i) => setTimeout(() => setPhase(i + 1), p.at))
    return () => timers.forEach(clearTimeout)
  }, [])
  return (
    <p className="status" role="status">
      <span className="status-dot" aria-hidden />
      <span key={phase} className="status-text">
        {PHASES[phase].text}
      </span>
    </p>
  )
}
