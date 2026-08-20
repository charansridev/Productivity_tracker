import { useEffect, useState } from 'react'
import { Tag } from './ui'

const API = 'https://alfa-leetcode-api.onrender.com/daily'

const LEVELS = {
  EASY: { label: 'EASY', cls: 'text-bone', shadow: '3px 3px 0 rgba(255,255,255,0.15)' },
  MEDIUM: { label: 'MEDIUM', cls: 'text-smoke-3', shadow: '3px 3px 0 rgba(166,166,166,0.25)' },
  HARD: { label: 'HARD', cls: 'text-accent', shadow: '3px 3px 0 rgba(234,21,20,0.4)' }
}

export default function DailyProblem() {
  const [state, setState] = useState({ status: 'loading' })
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let alive = true
    setState({ status: 'loading' })
    fetch(API)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!alive) return
        const diff = String(data.difficulty ?? '').toUpperCase()
        if (LEVELS[diff]) {
          setState({ status: 'ok', difficulty: diff, date: data.date })
        } else {
          setState({ status: 'error' })
        }
      })
      .catch(() => {
        if (alive) setState({ status: 'error' })
      })
    return () => {
      alive = false
    }
  }, [tick])

  const level = state.status === 'ok' ? LEVELS[state.difficulty] : null

  return (
    <section className="dot-border p-4 md:p-5">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-dot text-2xl uppercase tracking-[0.2em] text-bone">SOLVE THIS PROBLEM OF THE DAY</h2>
        <span className="hidden font-dot text-sm uppercase tracking-[0.2em] text-smoke-3 sm:block">LEETCODE DAILY</span>
      </div>

      <div className="flex items-center justify-between gap-4">
        {state.status === 'loading' && (
          <span className="font-dot text-xl uppercase tracking-[0.2em] text-smoke-3">SYNCING...</span>
        )}

        {state.status === 'error' && (
          <div className="flex items-center gap-4">
            <span className="font-dot text-xl uppercase tracking-[0.2em] text-smoke-3">UNAVAILABLE</span>
            <button
              onClick={() => setTick((t) => t + 1)}
              className="sharp border border-smoke-2 px-2 py-1 font-dot text-base uppercase tracking-wider text-bone transition-colors hover:border-accent hover:text-accent"
            >
              RETRY
            </button>
          </div>
        )}

        {level && (
          <>
            <span
              className={`stat-number text-6xl uppercase md:text-7xl ${level.cls}`}
              style={{ textShadow: level.shadow }}
            >
              {level.label}
            </span>
            <span className="font-dot text-sm uppercase tracking-[0.2em] text-smoke-3">{state.date}</span>
          </>
        )}
      </div>

      <div className="mt-3">
        <Tag>DIFFICULTY ONLY // NO SPOILERS</Tag>
      </div>
    </section>
  )
}