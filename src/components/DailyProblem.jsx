const LEVELS = {
  EASY: { cls: 'text-bone', shadow: '2px 2px 0 rgba(255,255,255,0.15)' },
  MEDIUM: { cls: 'text-smoke-3', shadow: '2px 2px 0 rgba(166,166,166,0.25)' },
  HARD: { cls: 'text-accent', shadow: '2px 2px 0 rgba(234,21,20,0.4)' }
}

export default function DailyProblem({ status, title, difficulty, date, done, onToggle, onRetry }) {
  const level = status === 'ok' ? LEVELS[difficulty] : null

  return (
    <section className="dot-border p-4">
      <div className="mb-2 flex items-center justify-between">
        <h2 className="font-dot text-xl uppercase tracking-[0.2em] text-bone">SOLVE THIS PROBLEM OF THE DAY</h2>
        <span className="hidden font-dot text-xs uppercase tracking-[0.2em] text-smoke-3 sm:block">LEETCODE DAILY</span>
      </div>

      {status === 'loading' && (
        <p className="font-dot text-base uppercase tracking-[0.2em] text-smoke-3">SYNCING...</p>
      )}

      {status === 'error' && (
        <div className="flex items-center gap-3">
          <span className="font-dot text-base uppercase tracking-[0.2em] text-smoke-3">UNAVAILABLE</span>
          <button
            onClick={onRetry}
            className="sharp border border-smoke-2 px-2 py-0.5 font-dot text-sm uppercase tracking-wider text-bone transition-colors hover:border-accent hover:text-accent"
          >
            RETRY
          </button>
        </div>
      )}

      {level && (
        <div className="flex items-center justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span
              className={`stat-number shrink-0 text-4xl uppercase ${level.cls}`}
              style={{ textShadow: level.shadow }}
            >
              {difficulty}
            </span>
            <div className="min-w-0">
              <p className="truncate font-body text-base font-medium text-bone" title={title}>
                {title}
              </p>
              <span className="font-dot text-xs uppercase tracking-[0.2em] text-smoke-3">{date}</span>
            </div>
          </div>

          <button
            onClick={onToggle}
            className={`sharp shrink-0 border px-3 py-1 font-dot text-base uppercase tracking-wider transition-colors ${
              done ? 'border-accent bg-accent text-black' : 'border-smoke-2 text-bone hover:border-bone'
            }`}
          >
            {done ? 'SOLVED ✓' : 'MARK SOLVED'}
          </button>
        </div>
      )}
    </section>
  )
}