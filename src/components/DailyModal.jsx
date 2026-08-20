import { useEffect } from 'react'
import { longLabel, todayISO } from '../lib/dates'
import { PixelButton } from './ui'
import TodoPanel from './TodoPanel'

export default function DailyModal({ date, todos, editable, onAddTask, onToggle, onDelete, onClose }) {
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const isToday = date === todayISO()

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Log for ${longLabel(date)}`}
    >
      <div
        className="panel w-full max-w-lg border border-bone p-5 shadow-[4px_4px_0_0_#EA1514]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="font-dot text-sm uppercase tracking-[0.2em] text-smoke-3">
              {isToday ? 'TODAY // EDITABLE' : 'PAST RECORD // READ ONLY'}
            </div>
            <h2 className="mt-1 font-dot text-3xl leading-none text-bone">{longLabel(date)}</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="sharp border border-bone px-2 py-1 font-dot text-xl leading-none text-bone transition-colors hover:border-accent hover:text-accent"
          >
            ✕
          </button>
        </div>

        <TodoPanel
          todos={todos}
          editable={editable}
          onAddTask={onAddTask}
          onToggle={onToggle}
          onDelete={onDelete}
        />

        <div className="mt-5 flex items-center justify-between border-t border-dotted border-smoke-2 pt-4">
          <span className="font-dot text-lg uppercase tracking-[0.2em] text-smoke-3">
            {editable ? 'COMPLETE TASKS TO LOG THEM' : (
              <span className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 bg-smoke-3" />
                LOCKED
              </span>
            )}
          </span>
          <PixelButton variant="ghost" onClick={onClose}>
            {editable ? 'DONE' : 'CLOSE'}
          </PixelButton>
        </div>
      </div>
    </div>
  )
}