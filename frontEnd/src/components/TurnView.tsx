import { CircleAlert, RotateCcw, SearchX, X } from 'lucide-react'
import { forwardRef } from 'react'
import type { Turn } from '../useThread'
import { Markdown } from './Markdown'
import { sourcesHeading } from '../api'
import { SourceList } from './Sources'
import { StatusLine } from './StatusLine'

interface Props {
  turn: Turn
  index: number
  focused: boolean
  onFocus: () => void
  onRetry: () => void
  onRemove: () => void
}

export const TurnView = forwardRef<HTMLElement, Props>(function TurnView(
  { turn, index, focused, onFocus, onRetry, onRemove },
  ref,
) {
  return (
    <article
      ref={ref}
      className={`turn${focused ? ' is-focused' : ''}`}
      data-turn-id={turn.id}
      aria-labelledby={`q-${turn.id}`}
      onClick={onFocus}
      onFocusCapture={onFocus}
    >
      <header className="turn-q">
        <span className="turn-n">Q{index + 1}</span>
        <h2 id={`q-${turn.id}`}>{turn.question}</h2>
      </header>

      {turn.status === 'pending' && <StatusLine />}

      {turn.status === 'error' && (
        <div className="notice notice-error" role="alert">
          <CircleAlert size={16} aria-hidden />
          <p>{turn.error}</p>
          <div className="notice-actions">
            <button type="button" className="btn btn-quiet" onClick={onRetry}>
              <RotateCcw size={14} aria-hidden /> Retry
            </button>
            <button type="button" className="btn btn-quiet" onClick={onRemove}>
              <X size={14} aria-hidden /> Remove
            </button>
          </div>
        </div>
      )}

      {turn.status === 'done' && (
        <>
          {turn.covered === false && (
            <div className="notice notice-gap">
              <SearchX size={16} aria-hidden />
              <p>
                <strong>Not covered in the docs.</strong> The indexed pages don't answer this, so treat anything below
                as a pointer, not a reference.
              </p>
            </div>
          )}
          <Markdown text={turn.answer ?? ''} />
          {turn.sources && turn.sources.length > 0 && (
            <section className="turn-sources" aria-label={`${sourcesHeading(turn)} for Q${index + 1}`}>
              <h3>
                {sourcesHeading(turn)} <span>{turn.sources.length}</span>
              </h3>
              <SourceList sources={turn.sources} compact uncovered={turn.covered === false} />
            </section>
          )}
        </>
      )}
    </article>
  )
})
