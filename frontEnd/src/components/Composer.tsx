import { ArrowUp } from 'lucide-react'
import { forwardRef, useState, type FormEvent, type KeyboardEvent } from 'react'

const MAX = 4000

interface Props {
  busy: boolean
  onAsk: (question: string) => void
}

export const Composer = forwardRef<HTMLTextAreaElement, Props>(function Composer({ busy, onAsk }, ref) {
  const [value, setValue] = useState('')
  const trimmed = value.trim()
  const tooLong = value.length > MAX
  const canSend = !busy && trimmed.length > 0 && !tooLong

  function submit(e?: FormEvent) {
    e?.preventDefault()
    if (!canSend) return
    onAsk(trimmed)
    setValue('')
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <form className="composer" onSubmit={submit}>
      <div className="composer-field">
        <label htmlFor="question" className="sr-only">
          Ask about the LangChain Python docs
        </label>
        <textarea
          id="question"
          ref={ref}
          rows={1}
          value={value}
          placeholder="Ask about the LangChain Python docs…"
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={onKeyDown}
          aria-describedby="composer-hint"
          autoFocus
        />
        <button type="submit" className="btn btn-primary" disabled={!canSend}>
          <ArrowUp size={16} aria-hidden />
          Ask
        </button>
      </div>
      <p id="composer-hint" className="composer-hint">
        {tooLong ? (
          <span className="composer-over">
            {value.length.toLocaleString()} / {MAX.toLocaleString()} characters: shorten the question to send it
          </span>
        ) : busy ? (
          'Waiting for the current answer…'
        ) : (
          <>
            <kbd>Enter</kbd> to ask · <kbd>Shift</kbd> + <kbd>Enter</kbd> for a new line
          </>
        )}
      </p>
    </form>
  )
})
