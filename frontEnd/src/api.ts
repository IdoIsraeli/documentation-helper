export interface Source {
  url: string
  snippet: string
}

export interface ChatReply {
  answer: string
  covered: boolean
  sources: Source[]
}

export interface HistoryMessage {
  role: 'user' | 'assistant'
  content: string
}

const API_BASE = import.meta.env.VITE_API_URL ?? ''

export class ChatError extends Error {}

export async function sendChat(
  message: string,
  history: HistoryMessage[],
  signal?: AbortSignal,
): Promise<ChatReply> {
  let res: Response
  try {
    res = await fetch(`${API_BASE}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, history }),
      signal,
    })
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw err
    throw new ChatError("Can't reach the docs server. Check that the backend is running on port 8000, then retry.")
  }

  if (!res.ok) {
    let detail = ''
    try {
      const body = await res.json()
      detail = typeof body.detail === 'string' ? body.detail : ''
    } catch {
      /* not JSON */
    }
    if (res.status === 422) throw new ChatError(detail || 'That question was empty or too long (4,000 characters max).')
    if (res.status === 502 || res.status === 504 || res.status === 500)
      throw new ChatError(detail || 'The assistant failed to answer. Retry in a moment.')
    throw new ChatError(`The docs server returned an error (${res.status}). Retry in a moment.`)
  }

  return (await res.json()) as ChatReply
}

/** Turn a docs URL into the pieces the UI shows. */
export function describeSource(url: string) {
  let path = url
  try {
    path = new URL(url).pathname
  } catch {
    /* keep raw */
  }
  const parts = path
    .replace(/^\/oss\/python\//, '')
    .replace(/\.md$/, '')
    .split('/')
    .filter(Boolean)
  const leaf = parts.at(-1) ?? path
  const module = parts.slice(0, -1).map(toIdent).join('.')
  const title = leaf
    .split('-')
    .map((w, i) => (i === 0 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ')
  return {
    /** e.g. "deepagents" */
    module,
    /** e.g. "quickstart" */
    name: toIdent(leaf),
    /** e.g. "Quickstart" */
    title,
    /** e.g. "deepagents/quickstart" */
    path: parts.join('/'),
    /** The readable docs page, not the raw markdown */
    href: url.replace(/\.md$/, ''),
  }
}

function toIdent(s: string) {
  return s.replace(/-/g, '_')
}

/** Uncovered answers still return the pages the search found; label them honestly. */
export function sourcesHeading(turn: { covered?: boolean }) {
  return turn.covered === false ? 'Closest pages searched' : 'Sources'
}
