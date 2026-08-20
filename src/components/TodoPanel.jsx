import { useRef, useState } from 'react'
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

export default function TodoPanel({ todos, editable, onAdd, onToggle, onDelete }) {
  const [draft, setDraft] = useState('')
  const inputRef = useRef(null)

  function add() {
    const text = draft.trim()
    if (!text) return
    setDraft('')
    onAdd(text)
  }

  const doneCount = todos.filter((t) => t.done).length
  const rate = todos.length > 0 ? Math.round((doneCount / todos.length) * 100) : 0

  return (
    <div className="flex flex-col gap-4">
      {editable && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            add()
          }}
        >
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="ADD A TASK..."
            className="sharp min-w-0 flex-1 border border-smoke-2 bg-black px-3 py-2 font-body text-sm text-bone outline-none transition-colors placeholder:text-smoke-3 focus:border-bone"
          />
          <PixelButton variant="solid" type="submit" disabled={!draft.trim()}>
            ADD
          </PixelButton>
        </form>
      )}

      {todos.length === 0 ? (
        <p className="py-6 text-center font-dot text-lg uppercase tracking-[0.2em] text-smoke-3">
          {editable ? 'NO TASKS YET — ADD ONE ABOVE' : 'NOTHING LOGGED THIS DAY'}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {todos.map((t, i) => (
            <li
              key={i}
              className={`flex items-center gap-3 border border-dotted py-2 pl-2 pr-1 ${
                t.done ? 'border-smoke-1' : 'border-smoke-2'
              }`}
            >
              <Checkbox done={t.done} editable={editable} onClick={() => onToggle(i)} />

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

              <Status done={t.done} completedAt={t.completedAt} />

              {editable && (
                <button
                  onClick={() => onDelete(i)}
                  aria-label={`Delete ${t.text}`}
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