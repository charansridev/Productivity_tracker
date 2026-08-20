import { timeHM } from '../lib/dates'
import { PixelButton } from './ui'

function Checkbox({ done, editable, onClick }) {
  return (
    <button
      onClick={editable ? onClick : undefined}
      disabled={!editable}
      aria-label={done ? 'Mark as not done' : 'Mark as done'}
      className={`sharp flex h-5 w-5 shrink-0 items-center justify-center border font-dot text-sm leading-none transition-colors ${
        done ? 'border-accent bg-accent text-black' : 'border-smoke-2 bg-black text-transparent'
      } ${editable ? 'hover:border-bone' : 'cursor-default'}`}
    >
      ✓
    </button>
  )
}

function Status({ done, completedAt }) {
  return done ? (
    <span className="font-dot text-sm leading-none text-smoke-3">DONE {timeHM(completedAt)}</span>
  ) : (
    <span className="font-dot text-sm leading-none text-smoke-3">OPEN</span>
  )
}

export default function TodoPanel({ todos, editable, onAddTask, onToggle, onDelete }) {
  const doneCount = todos.filter((t) => t.done).length
  const rate = todos.length > 0 ? Math.round((doneCount / todos.length) * 100) : 0

  return (
    <div className="flex flex-col gap-4">
      {editable && (
        <PixelButton variant="solid" onClick={onAddTask} className="w-full justify-center">
          + ADD TASK
        </PixelButton>
      )}

      {todos.length === 0 ? (
        <p className="py-6 text-center font-dot text-lg uppercase tracking-[0.2em] text-smoke-3">
          {editable ? 'NO TASKS — HIT "ADD TASK" ABOVE' : 'NOTHING LOGGED THIS DAY'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {todos.map((t) => (
            <li
              key={t.id}
              className={`flex items-center gap-3 border border-dotted py-2 pl-2 pr-1 ${
                t.done ? 'border-smoke-1' : 'border-smoke-2'
              }`}
            >
              <Checkbox done={t.done} editable={editable} onClick={() => onToggle(t)} />

              <div className="min-w-0 flex-1">
                <p
                  className={`break-words font-body text-sm leading-snug ${
                    t.done ? 'text-smoke-3 line-through' : 'text-bone'
                  }`}
                >
                  {t.text}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                  <span className="font-dot text-xs leading-none text-smoke-3">ADD {timeHM(t.addedAt)}</span>
                  {t.done && (
                    <span className="font-dot text-xs leading-none text-accent">DONE {timeHM(t.completedAt)}</span>
                  )}
                </div>
              </div>

              {t.kind === 'recurring' && (
                <span className="shrink-0 border border-dotted border-accent px-1.5 py-0.5 font-dot text-xs uppercase leading-none text-accent">
                  {t.schedule}
                </span>
              )}

              {t.kind === 'daily' && (
                <span className="shrink-0 border border-dotted border-bone px-1.5 py-0.5 font-dot text-xs uppercase leading-none text-bone">
                  POTD
                </span>
              )}

              <Status done={t.done} completedAt={t.completedAt} />

              {editable && t.kind !== 'daily' && (
                <button
                  onClick={() => onDelete(t)}
                  aria-label={`Delete ${t.text}`}
                  title={t.kind === 'recurring' ? 'Remove recurring task everywhere' : 'Delete task'}
                  className="sharp px-1.5 py-0.5 font-dot text-base leading-none text-smoke-3 transition-colors hover:border hover:border-accent hover:text-accent"
                >
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between border-t border-dotted border-smoke-2 pt-3">
        <span className="font-dot text-lg uppercase tracking-[0.2em] text-smoke-3">
          {doneCount}/{todos.length} DONE
        </span>
        <span className={`stat-number text-3xl ${rate >= 100 && todos.length > 0 ? 'text-accent' : 'text-bone'}`}>
          {todos.length > 0 ? `${rate}%` : '--'}
        </span>
      </div>
    </div>
  )
}