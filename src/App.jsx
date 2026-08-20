import { useEffect, useMemo, useState } from 'react'
import Heatmap from './components/Heatmap'
import DailyModal from './components/DailyModal'
import StatsBar from './components/StatsBar'
import TodoPanel from './components/TodoPanel'
import { Tag } from './components/ui'
import { loadAll, saveAll, toList } from './lib/storage'
import { computeStreaks, computeTotals } from './lib/streaks'
import { nowStamp, todayISO } from './lib/dates'

function mutateDay(prev, date, fn) {
  const next = { ...prev }
  const day = { todos: [...(next[date]?.todos ?? [])] }
  fn(day.todos)
  if (day.todos.length > 0) {
    next[date] = day
  } else {
    delete next[date]
  }
  saveAll(next)
  return next
}

export default function App() {
  const [logs, setLogs] = useState({})
  const [selected, setSelected] = useState(null)

  useEffect(() => {
    setLogs(loadAll())
  }, [])

  const today = todayISO()
  const list = useMemo(() => toList(logs), [logs])
  const { current, longest } = useMemo(() => computeStreaks(list), [list])
  const { totalAdded, totalDone, activeDays } = useMemo(() => computeTotals(list), [list])
  const successRate = totalAdded > 0 ? Math.round((totalDone / totalAdded) * 100) : 0

  const todayTodos = logs[today]?.todos ?? []

  function handleAdd(date, text) {
    setLogs((prev) =>
      mutateDay(prev, date, (todos) => {
        todos.push({ text, done: false, addedAt: nowStamp(), completedAt: null })
      })
    )
  }

  function handleToggle(date, index) {
    setLogs((prev) =>
      mutateDay(prev, date, (todos) => {
        const todo = { ...todos[index] }
        todo.done = !todo.done
        todo.completedAt = todo.done ? nowStamp() : null
        todos[index] = todo
      })
    )
  }

  function handleDelete(date, index) {
    setLogs((prev) =>
      mutateDay(prev, date, (todos) => {
        todos.splice(index, 1)
      })
    )
  }

  const editable = (date) => date === today

  return (
    <div className="min-h-screen bg-void text-bone">
      <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 md:py-12">
        <header className="mb-8">
          <Tag>PERSONAL TRACKING SYSTEM</Tag>
          <h1 className="mt-2 font-dot text-5xl uppercase leading-none tracking-tight text-bone md:text-6xl">
            NOTHING<span className="text-accent">//</span>PRODUCTIVITY
          </h1>
          <p className="mt-3 max-w-xl font-body text-sm leading-relaxed text-smoke-3">
            Add tasks below, tick them off when done. Completed tasks light up the grid; streaks and success rate
            track your run.
          </p>
          <div className="mt-4 inline-flex items-center gap-2 dot-border px-3 py-1.5">
            <span className="h-2 w-2 bg-accent" />
            <span className="font-dot text-lg uppercase tracking-[0.15em] text-bone">SESSION: {today}</span>
          </div>
        </header>

        <main className="flex flex-col gap-8">
          <StatsBar current={current} longest={longest} activeDays={activeDays} successRate={successRate} />

          <section className="dot-border p-4 md:p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-dot text-2xl uppercase tracking-[0.2em] text-bone">YEAR GRID</h2>
              <span className="hidden font-dot text-sm uppercase tracking-[0.2em] text-smoke-3 sm:block">
                CLICK A DAY TO VIEW
              </span>
            </div>
            <Heatmap logs={logs} selected={selected} onSelect={setSelected} />
          </section>

          <section className="dot-border p-4 md:p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-dot text-2xl uppercase tracking-[0.2em] text-bone">TODAY'S TASKS</h2>
              <span className="font-dot text-sm uppercase tracking-[0.2em] text-accent">EDITABLE</span>
            </div>
            <TodoPanel
              todos={todayTodos}
              editable
              onAdd={(text) => handleAdd(today, text)}
              onToggle={(i) => handleToggle(today, i)}
              onDelete={(i) => handleDelete(today, i)}
            />
          </section>
        </main>

        <footer className="mt-10 flex items-center justify-between border-t border-dotted border-smoke-2 pt-4">
          <Tag>DATA STORED LOCALLY IN YOUR BROWSER</Tag>
          <Tag>NOTHING OS // MONO</Tag>
        </footer>
      </div>

      {selected && (
        <DailyModal
          date={selected}
          todos={logs[selected]?.todos ?? []}
          editable={editable(selected)}
          onAdd={(text) => handleAdd(selected, text)}
          onToggle={(i) => handleToggle(selected, i)}
          onDelete={(i) => handleDelete(selected, i)}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  )
}