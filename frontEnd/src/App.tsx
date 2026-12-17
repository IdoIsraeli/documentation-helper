import { Plus, Undo2, X } from 'lucide-react'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Composer } from './components/Composer'
import { EmptyState } from './components/EmptyState'
import { SourcesPanel } from './components/Sources'
import { TurnView } from './components/TurnView'
import { useThread } from './useThread'

function App() {
  const thread = useThread()
  const { turns } = thread

  const scrollRef = useRef<HTMLDivElement>(null)
  const composerRef = useRef<HTMLTextAreaElement>(null)
  const turnEls = useRef(new Map<string, HTMLElement>())
  const [focusedId, setFocusedId] = useState<string | null>(null)
  const [inView, setInView] = useState<[number, number] | null>(null)
  const scrollTarget = useRef<string | null>(null)

  // Work out which turn sits on the reading line and which ones are on screen
  const measure = useCallback(() => {
    const box = scrollRef.current
    if (!box || turns.length === 0) {
      setInView(null)
      return
    }
    const view = box.getBoundingClientRect()
    const readingLine = view.top + view.height * 0.3
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 4
    let first = -1
    let last = -1
    let reading = 0
    turns.forEach((t, i) => {
      const r = turnEls.current.get(t.id)?.getBoundingClientRect()
      if (!r) return
      if (r.bottom > view.top && r.top < view.bottom) {
        if (first < 0) first = i
        last = i
      }
      if (r.top <= readingLine) reading = i
    })
    if (atBottom) reading = turns.length - 1
    setInView(first < 0 ? null : [first, last])
    setFocusedId(turns[reading]?.id ?? null)
  }, [turns])

  useLayoutEffect(() => {
    if (scrollTarget.current) {
      turnEls.current.get(scrollTarget.current)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
      scrollTarget.current = null
    }
    const frame = requestAnimationFrame(measure)
    return () => cancelAnimationFrame(frame)
  }, [measure])

  useEffect(() => {
    const box = scrollRef.current
    if (!box) return
    let frame = 0
    const onScroll = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(measure)
    }
    box.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      box.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [measure])

  // "/" jumps to the question box from anywhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !/^(INPUT|TEXTAREA)$/.test(target.tagName)) {
        e.preventDefault()
        composerRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // The undo offer goes away on its own
  useEffect(() => {
    if (!thread.canUndo) return
    const t = setTimeout(thread.dismissUndo, 8000)
    return () => clearTimeout(t)
  }, [thread.canUndo, thread.dismissUndo])

  function ask(question: string) {
    const id = thread.ask(question)
    setFocusedId(id)
    scrollTarget.current = id
  }

  function newChat() {
    thread.clear()
    setFocusedId(null)
    composerRef.current?.focus()
  }

  const focusedIndex = turns.findIndex((t) => t.id === focusedId)
  const focusedTurn = focusedIndex >= 0 ? turns[focusedIndex] : turns.at(-1)
  const shownIndex = focusedIndex >= 0 ? focusedIndex : turns.length - 1

  return (
    <div className="app">
      <header className="bar">
        <div className="brand">
          <span className="brand-mark" aria-hidden />
          <span className="brand-name">docs-helper</span>
          <span className="brand-scope">LangChain · Python</span>
        </div>
        {inView && (
          <p className="guide" aria-live="off">
            in view{' '}
            <b>
              Q{inView[0] + 1}
              {inView[1] !== inView[0] && <>–Q{inView[1] + 1}</>}
            </b>{' '}
            of {turns.length}
          </p>
        )}
        <button type="button" className="btn btn-outline bar-new" onClick={newChat} disabled={turns.length === 0}>
          <Plus size={16} aria-hidden />
          New chat
        </button>
      </header>

      <div className="work">
        <main className="panel-thread">
          <div className="thread-scroll" ref={scrollRef}>
            {turns.length === 0 ? (
              <EmptyState onAsk={ask} />
            ) : (
              <div className={thread.busy ? 'thread is-waiting' : 'thread'}>
                {turns.map((turn, i) => (
                  <TurnView
                    key={turn.id}
                    ref={(el) => {
                      if (el) turnEls.current.set(turn.id, el)
                      else turnEls.current.delete(turn.id)
                    }}
                    turn={turn}
                    index={i}
                    focused={turn.id === focusedTurn?.id}
                    onFocus={() => setFocusedId(turn.id)}
                    onRetry={() => thread.retry(turn.id)}
                    onRemove={() => thread.remove(turn.id)}
                  />
                ))}
              </div>
            )}
          </div>
          <Composer ref={composerRef} busy={thread.busy} onAsk={ask} />
        </main>

        <SourcesPanel turn={focusedTurn} index={shownIndex} />
      </div>

      {thread.canUndo && (
        <div className="toast" role="status">
          <span>Chat cleared.</span>
          <button type="button" className="btn btn-quiet" onClick={thread.undoClear}>
            <Undo2 size={14} aria-hidden /> Undo
          </button>
          <button type="button" className="toast-close" onClick={thread.dismissUndo} aria-label="Dismiss">
            <X size={14} aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}

export default App
