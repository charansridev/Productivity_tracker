import { useEffect, useState } from 'react'
import { addDays, todayISO, weekdayOf } from '../lib/dates'
import { PixelButton } from './ui'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const FREQUENCIES = [
  { value: 'daily', label: 'DAILY' },
  { value: 'weekly', label: 'WEEKLY' },
  { value: 'monthly', label: 'MONTHLY' }
]

function Segment({ options, value, onChange }) {
  return (
    <div className="flex border border-smoke-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`flex-1 px-2 py-1.5 font-dot text-base uppercase tracking-wider transition-colors ${
            value === opt.value ? 'bg-bone text-black' : 'text-smoke-3 hover:text-bone'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="font-dot text-sm uppercase tracking-[0.25em] text-smoke-3">{label}</span>
      {children}
    </div>
  )
}

export default function AddTaskModal({ onAdd, onClose }) {
  const [text, setText] = useState('')
  const [day, setDay] = useState('today')
  const [kind, setKind] = useState('single')
  const [freq, setFreq] = useState('daily')
  const [weekdays, setWeekdays] = useState([weekdayOf(todayISO())])
  const [dayOfMonth, setDayOfMonth] = useState(new Date().getDate())

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function toggleWeekday(i) {
    setWeekdays((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]))
  }

  const valid =
    text.trim().length > 0 &&
    (kind === 'single' || freq === 'daily' || (freq === 'weekly' && weekdays.length > 0))

  function submit() {
    if (!valid) return
    onAdd({
      text: text.trim(),
      kind,
      frequency: freq,
      weekdays,
      dayOfMonth,
      date: day === 'tomorrow' ? addDays(todayISO(), 1) : todayISO()
    })
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Add task"
    >
      <div
        className="panel w-full max-w-md border border-bone p-5 shadow-[4px_4px_0_0_#EA1514]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <div className="font-dot text-sm uppercase tracking-[0.2em] text-smoke-3">NEW ENTRY</div>
            <h2 className="mt-1 font-dot text-3xl leading-none text-bone">ADD TASK</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="sharp border border-bone px-2 py-1 font-dot text-xl leading-none text-bone transition-colors hover:border-accent hover:text-accent"
          >
            ✕
          </button>
        </div>

        <form
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
        >
          <Field label="TASK NAME">
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="E.G. RUN 5K"
              className="sharp min-w-0 border border-smoke-2 bg-black px-3 py-2 font-body text-sm text-bone outline-none transition-colors placeholder:text-smoke-3 focus:border-bone"
            />
          </Field>

          <Field label="SCHEDULED FOR">
            <Segment
              options={[
                { value: 'today', label: 'TODAY' },
                { value: 'tomorrow', label: 'TOMORROW' }
              ]}
              value={day}
              onChange={setDay}
            />
          </Field>

          <Field label="TASK TYPE">
            <Segment
              options={[
                { value: 'single', label: 'SINGLE-TIME' },
                { value: 'recurring', label: 'RECURRING' }
              ]}
              value={kind}
              onChange={setKind}
            />
          </Field>

          {kind === 'recurring' && (
            <>
              <Field label="FREQUENCY">
                <Segment options={FREQUENCIES} value={freq} onChange={setFreq} />
              </Field>

              {freq === 'weekly' && (
                <Field label="REPEATS ON">
                  <div className="flex gap-1">
                    {WEEKDAYS.map((d, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => toggleWeekday(i)}
                        aria-label={`Toggle ${d}`}
                        className={`sharp h-9 w-9 font-dot text-lg leading-none transition-colors ${
                          weekdays.includes(i) ? 'bg-bone text-black' : 'dot-border border border-smoke-2 text-smoke-3 hover:text-bone'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </Field>
              )}

              {freq === 'monthly' && (
                <Field label="DAY OF MONTH">
                  <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDayOfMonth(d)}
                        className={`sharp h-8 font-dot text-base leading-none transition-colors ${
                          d === dayOfMonth ? 'bg-bone text-black' : 'dot-border border border-smoke-2 text-smoke-3 hover:text-bone'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </Field>
              )}
            </>
          )}

          <div className="mt-1 flex items-center justify-end gap-2 border-t border-dotted border-smoke-2 pt-4">
            <PixelButton variant="ghost" onClick={onClose}>
              CANCEL
            </PixelButton>
            <PixelButton variant="solid" type="submit" disabled={!valid}>
              ADD TASK
            </PixelButton>
          </div>
        </form>
      </div>
    </div>
  )
}