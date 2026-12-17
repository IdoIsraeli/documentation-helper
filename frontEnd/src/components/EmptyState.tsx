import { ExampleSource } from './Sources'

const EXAMPLES = [
  'What are deep agents?',
  'How do I add memory to a LangGraph agent?',
  'How do I stream tokens from a chat model?',
]

export function EmptyState({ onAsk }: { onAsk: (q: string) => void }) {
  return (
    <div className="empty">
      <h1>Ask the LangChain Python docs</h1>
      <p>
        Every answer is built from pages of <code>docs.langchain.com/oss/python</code> and lists the ones it used. If
        the docs don't cover something, it says so.
      </p>
      <ul className="empty-examples" aria-label="Example questions">
        {EXAMPLES.map((q, i) => (
          <li key={q}>
            <button type="button" onClick={() => onAsk(q)}>
              <span className="empty-examples-n" aria-hidden>
                {String.fromCharCode(97 + i)}
              </span>
              {q}
            </button>
          </li>
        ))}
      </ul>
      <ExampleSource className="empty-example" />
    </div>
  )
}
