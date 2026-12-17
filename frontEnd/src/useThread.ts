import { useCallback, useEffect, useRef, useState } from 'react'
import { ChatError, sendChat, type HistoryMessage, type Source } from './api'

export interface Turn {
  id: string
  question: string
  status: 'pending' | 'done' | 'error'
  answer?: string
  covered?: boolean
  sources?: Source[]
  error?: string
}

const STORAGE_KEY = 'docs-helper:thread:v1'

function load(): Turn[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const turns = JSON.parse(raw) as Turn[]
    // A request can't survive a reload: show it as failed so it can be retried
    return turns.map((t) =>
      t.status === 'pending'
        ? { ...t, status: 'error', error: 'This question was interrupted by a page reload. Retry to ask it again.' }
        : t,
    )
  } catch {
    return []
  }
}

function historyBefore(turns: Turn[], index: number): HistoryMessage[] {
  return turns.slice(0, index).flatMap((t) =>
    t.status === 'done' && t.answer
      ? [
          { role: 'user' as const, content: t.question },
          { role: 'assistant' as const, content: t.answer },
        ]
      : [],
  )
}

export function useThread() {
  const [turns, setTurns] = useState<Turn[]>(load)
  const [cleared, setCleared] = useState<Turn[] | null>(null)
  const turnsRef = useRef(turns)
  useEffect(() => {
    turnsRef.current = turns
  }, [turns])
  const controllers = useRef(new Map<string, AbortController>())

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(turns))
    } catch {
      /* storage full or disabled: the thread still works for this session */
    }
  }, [turns])

  const run = useCallback(async (id: string, question: string, history: HistoryMessage[]) => {
    const controller = new AbortController()
    controllers.current.set(id, controller)
    try {
      const reply = await sendChat(question, history, controller.signal)
      setTurns((ts) =>
        ts.map((t) =>
          t.id === id
            ? { ...t, status: 'done', answer: reply.answer, covered: reply.covered, sources: reply.sources, error: undefined }
            : t,
        ),
      )
    } catch (err) {
      if ((err as Error).name === 'AbortError') return
      const message = err instanceof ChatError ? err.message : 'Something went wrong. Retry in a moment.'
      setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, status: 'error', error: message } : t)))
    } finally {
      controllers.current.delete(id)
    }
  }, [])

  const ask = useCallback(
    (question: string) => {
      const id = crypto.randomUUID()
      const history = historyBefore(turnsRef.current, turnsRef.current.length)
      setTurns((ts) => [...ts, { id, question, status: 'pending' }])
      setCleared(null)
      void run(id, question, history)
      return id
    },
    [run],
  )

  const retry = useCallback(
    (id: string) => {
      const index = turnsRef.current.findIndex((t) => t.id === id)
      if (index < 0) return
      const turn = turnsRef.current[index]
      setTurns((ts) => ts.map((t) => (t.id === id ? { ...t, status: 'pending', error: undefined } : t)))
      void run(id, turn.question, historyBefore(turnsRef.current, index))
    },
    [run],
  )

  const remove = useCallback((id: string) => {
    setTurns((ts) => ts.filter((t) => t.id !== id))
  }, [])

  const clear = useCallback(() => {
    controllers.current.forEach((c) => c.abort())
    controllers.current.clear()
    setCleared(turnsRef.current.filter((t) => t.status !== 'pending'))
    setTurns([])
  }, [])

  const undoClear = useCallback(() => {
    if (cleared) setTurns(cleared)
    setCleared(null)
  }, [cleared])

  const dismissUndo = useCallback(() => setCleared(null), [])

  return {
    turns,
    busy: turns.some((t) => t.status === 'pending'),
    canUndo: cleared !== null && cleared.length > 0,
    ask,
    retry,
    remove,
    clear,
    undoClear,
    dismissUndo,
  }
}
