import { ArrowUpRight } from 'lucide-react'
import { describeSource, sourcesHeading, type Source } from '../api'
import type { Turn } from '../useThread'

function ImportLine({ url }: { url: string }) {
  const s = describeSource(url)
  const full = s.module ? `from ${s.module} import ${s.name}` : `import ${s.name}`
  return (
    <code className="import" aria-hidden title={full}>
      {s.module ? (
        <>
          <span className="tok-kw">from</span> <span className="tok-mod">{s.module}</span>{' '}
          <span className="tok-kw">import</span> <span className="tok-fn">{s.name}</span>
        </>
      ) : (
        <>
          <span className="tok-kw">import</span> <span className="tok-fn">{s.name}</span>
        </>
      )}
    </code>
  )
}

export function SourceList({
  sources,
  compact = false,
  uncovered = false,
  example = false,
}: {
  sources: Source[]
  compact?: boolean
  uncovered?: boolean
  /** A static sample: no link, no open arrow */
  example?: boolean
}) {
  const cls = ['sources', compact && 'sources-compact', uncovered && 'sources-uncovered'].filter(Boolean).join(' ')
  return (
    <ol className={cls}>
      {sources.map((src, i) => {
        const s = describeSource(src.url)
        return (
          <li key={src.url}>
            <a className="source" href={s.href} target="_blank" rel="noreferrer" title={src.snippet}>
              <ImportLine url={src.url} />
              <span className="source-meta">
                <span className="source-title">
                  <span className="source-n">{i + 1}</span>
                  {s.title}
                  <span className="sr-only"> (opens the docs page in a new tab)</span>
                </span>
                <span className="source-path" title={s.path}>
                  {s.path}
                </span>
              </span>
              {!example && <ArrowUpRight className="source-go" size={16} aria-hidden />}
            </a>
          </li>
        )
      })}
    </ol>
  )
}

export function SourcesPanel({ turn, index }: { turn: Turn | undefined; index: number }) {
  return (
    <aside className="panel-sources" aria-labelledby="sources-heading">
      <div className="panel-head">
        <h2 id="sources-heading">{turn ? sourcesHeading(turn) : 'Sources'}</h2>
        {turn && <span className="panel-head-meta">Q{index + 1}</span>}
      </div>

      {!turn && (
        <>
          <p className="panel-empty">Each answer lists the docs pages it was built from. They show up here.</p>
          <ExampleSource />
        </>
      )}

      {turn?.status === 'pending' && <p className="panel-pending"># sources load with the answer…</p>}

      {turn?.status === 'error' && <p className="panel-empty">No sources: this question didn't get an answer.</p>}

      {turn?.status === 'done' &&
        (turn.sources && turn.sources.length > 0 ? (
          <>
            {turn.covered === false && (
              <p className="panel-note">The docs don't answer this question. These are the nearest pages the search found.</p>
            )}
            <SourceList sources={turn.sources} uncovered={turn.covered === false} />
          </>
        ) : (
          <p className="panel-empty">This answer didn't use any docs pages.</p>
        ))}

      <p className="panel-foot">
        Answers come only from the indexed LangChain Python docs at docs.langchain.com/oss/python.
      </p>
    </aside>
  )
}

/** How a source will look, shown before any question is asked. Not a link. */
export function ExampleSource({ className = '' }: { className?: string }) {
  return (
    <div className={`panel-example ${className}`} inert>
      <p className="panel-example-label">Example source</p>
      <SourceList
        example
        sources={[{ url: 'https://docs.langchain.com/oss/python/langchain/agents.md', snippet: '' }]}
      />
    </div>
  )
}
