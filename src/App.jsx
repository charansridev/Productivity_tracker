import { useEffect, useMemo, useState } from 'react'
import Heatmap from './components/Heatmap'
import DailyModal from './components/DailyModal'
import StatsBar from './components/StatsBar'
import TodoPanel from './components/TodoPanel'
import AddTaskModal from './components/AddTaskModal'
import DailyProblem from './components/DailyProblem'
import { Tag } from './components/ui'
import { loadAll, saveDays, saveRecurring } from './lib/storage'
import { computeStreaks, computeTotals } from './lib/streaks'
import { dayTodos } from './lib/tasks'
import { nowStamp, todayISO } from './lib/dates'
import { uid } from './lib/uid'

const DAILY_API = 'https://alfa-leetcode-api.onrender.com/daily'

function mutateDay(prev, date, fn) {
  const next = { ...prev }
  const day = { todos: [...(next[date]?.todos ?? [])], recurring: { ...(next[date]?.recurring ?? {}) } }
  fn(day)
  if (day.todos.length > 0 || Object.keys(day.recurring).length > 0) {
    next[date] = day
  } else {
    delete next[date]
  }
  saveDays(next)
  return next
}

export default function App() {
  const [days, setDays] = useState({})
  const [recurring, setRecurring] = useState([])
  const [selected, setSelected] = useState(null)
  const [addingTask, setAddingTask] = useState(false)
  const [daily, setDaily] = useState({ status: 'loading' })
  const [dailyTick, setDailyTick] = useState(0)

  useEffect(() => {
    const data = loadAll()
    setDays(data.days)
    setRecurring(data.recurring)
  }, [])

  useEffect(() => {
    let alive = true
    setDaily({ status: 'loading' })
    fetch(DAILY_API)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data) => {
        if (!alive) return
        const diff = String(data.difficulty ?? '').toUpperCase()
        if (!['EASY', 'MEDIUM', 'HARD'].includes(diff)) throw new Error('bad difficulty')
        setDaily({ status: 'ok', title: data.questionTitle, slug: data.titleSlug, difficulty: diff, date: data.date })
        ensureDailyTask(data.questionTitle, data.titleSlug)
      })
      .catch(() => {
        if (alive) setDaily({ status: 'error' })
      })
    return () => {
      alive = false
    }
  }, [dailyTick])

  const today = todayISO()
  const editable = (date) => date === today

  function ensureDailyTask(title, slug) {
    setDays((prev) => {
      const next = { ...prev }
      const day = { todos: [...(next[today]?.todos ?? [])], recurring: { ...(next[today]?.recurring ?? {}) } }
      const idx = day.todos.findIndex((t) => t.kind === 'daily')
      if (idx !== -1) {
        const todo = { ...day.todos[idx] }
        if (todo.slug !== slug) {
          todo.text = title
          todo.slug = slug
          todo.done = false
          todo.completedAt = null
        }
        day.todos[idx] = todo
      } else {
        day.todos.push({
          id: uid(),
          slug,
          text: title,
          done: false,
          addedAt: nowStamp(),
          completedAt: null,
          kind: 'daily'
        })
      }
      next[today] = day
      saveDays(next)
      return next
    })
  }

  const todayTodos = useMemo(() => dayTodos(today, days[today], recurring), [today, days, recurring])
  const list = useMemo(
    () => Object.keys(days).map((date) => ({ date, todos: dayTodos(date, days[date], recurring) })),
    [days, recurring]
  )

  const { current, longest } = useMemo(() => computeStreaks(list), [list])
  const { totalAdded, totalDone, activeDays } = useMemo(() => computeTotals(list), [list])
  const successRate = totalAdded > 0 ? Math.round((totalDone / totalAdded) * 100) : 0

  const dailyTask = todayTodos.find((t) => t.kind === 'daily')
  const dailyDone = dailyTask?.done ?? false

  function toggleDaily() {
    if (dailyTask) handleToggle(today, dailyTask)
  }

  function handleAddTask(payload) {
    if (payload.kind === 'recurring') {
      setRecurring((prev) => {
        const next = [
          ...prev,
          {
            id: uid(),
            text: payload.text,
            frequency: payload.frequency,
            weekdays: payload.weekdays,
            dayOfMonth: payload.dayOfMonth,
            startDate: payload.date,
            createdAt: nowStamp()
          }
        ]
        saveRecurring(next)
        return next
      })
    } else {
      setDays((prev) =>
        mutateDay(prev, payload.date, (day) => {
          day.todos.push({ id: uid(), text: payload.text, done: false, addedAt: nowStamp(), completedAt: null, kind: 'single' })
        })
      )
    }
  }

  function handleToggle(date, item) {
    if (item.kind !== 'recurring') {
      setDays((prev) =>
        mutateDay(prev, date, (day) => {
          const idx = day.todos.findIndex((t) => t.id === item.id)
          if (idx === -1) return
          const todo = { ...day.todos[idx] }
          todo.done = !todo.done
          todo.completedAt = todo.done ? nowStamp() : null
          day.todos[idx] = todo
        })
      )
    } else {
      setDays((prev) =>
        mutateDay(prev, date, (day) => {
          if (day.recurring[item.recurringId]) {
            delete day.recurring[item.recurringId]
          } else {
            day.recurring[item.recurringId] = nowStamp()
          }
        })
      )
    }
  }

  function handleDelete(date, item) {
    if (item.kind === 'daily') return

    if (item.kind === 'single') {
      setDays((prev) =>
        mutateDay(prev, date, (day) => {
          day.todos = day.todos.filter((t) => t.id !== item.id)
        })
      )
      return
    }

    if (!window.confirm('Remove this recurring task everywhere?')) return
    setRecurring((prev) => {
      const next = prev.filter((d) => d.id !== item.recurringId)
      saveRecurring(next)
      return next
    })
    setDays((prev) => {
      const next = { ...prev }
      let changed = false
      for (const d of Object.keys(next)) {
        if (next[d].recurring && next[d].recurring[item.recurringId]) {
          const day = { todos: [...next[d].todos], recurring: { ...next[d].recurring } }
          delete day.recurring[item.recurringId]
          if (day.todos.length > 0 || Object.keys(day.recurring).length > 0) {
            next[d] = day
          } else {
            delete next[d]
          }
          changed = true
        }
      }
      if (changed) saveDays(next)
      return next
    })
  }

  return (
    <div className="min-h-screen bg-void text-bone">
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
        <header className="mb-8">
          <Tag>PERSONAL TRACKING SYSTEM</Tag>
          <h1 className="mt-2 font-dot text-5xl uppercase leading-none tracking-tight text-bone md:text-6xl">
            NOTHING<span className="text-accent">//</span>PRODUCTIVITY
          </h1>
          <p className="mt-3 max-w-xl font-body text-sm leading-relaxed text-smoke-3">
            Add single-time or recurring tasks, tick them off when done. Completed tasks light up the grid; streaks
            and success rate track your run.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 dot-border px-3 py-1.5">
            <span className="h-2 w-2 bg-accent" />
            <span className="font-dot text-lg uppercase tracking-[0.15em] text-bone">SESSION: {today}</span>
          </div>
        </header>

        <main className="flex flex-col gap-8">
          <StatsBar current={current} longest={longest} activeDays={activeDays} successRate={successRate} />

          <DailyProblem
            status={daily.status}
            title={daily.title}
            difficulty={daily.difficulty}
            date={daily.date}
            done={dailyDone}
            onToggle={toggleDaily}
            onRetry={() => setDailyTick((t) => t + 1)}
          />

          <section className="dot-border p-4 md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-dot text-2xl uppercase tracking-[0.2em] text-bone">YEAR GRID</h2>
              <span className="hidden font-dot text-sm uppercase tracking-[0.2em] text-smoke-3 sm:block">
                CLICK A DAY TO VIEW
              </span>
            </div>
            <Heatmap days={days} recurring={recurring} selected={selected} onSelect={setSelected} />
          </section>

          <section className="dot-border p-4 md:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-dot text-2xl uppercase tracking-[0.2em] text-bone">TODAY'S TASKS</h2>
              <span className="font-dot text-sm uppercase tracking-[0.2em] text-accent">EDITABLE</span>
            </div>
            <TodoPanel
              todos={todayTodos}
              editable
              onAddTask={() => setAddingTask(true)}
              onToggle={(item) => handleToggle(today, item)}
              onDelete={(item) => handleDelete(today, item)}
            />
          </section>
        </main>

        <footer className="mt-10 flex items-center justify-between border-t border-dotted border-smoke-2 pt-4">
          <Tag>DATA STORED LOCALLY IN YOUR BROWSER</Tag>
          <Tag>NOTHING OS // MONO</Tag>
        </footer>
      </div>

      {addingTask && <AddTaskModal onAdd={handleAddTask} onClose={() => setAddingTask(false)} />}

      {selected && (
        <DailyModal
          date={selected}
          todos={dayTodos(selected, days[selected], recurring)}
          editable={editable(selected)}
          onAddTask={() => setAddingTask(true)}
          onToggle={(item) => handleToggle(selected, item)}
          onDelete={(item) => handleDelete(selected, item)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}