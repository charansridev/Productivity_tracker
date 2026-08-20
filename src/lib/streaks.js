import { addDays, todayISO } from './dates'

function isActiveDay(log) {
  return log.todos.some((t) => t.done)
}

export function computeStreaks(logs) {
  const active = new Set(logs.filter(isActiveDay).map((l) => l.date))
  if (active.size === 0) {
    return { current: 0, longest: 0 }
  }

  const sorted = [...active].sort()

  let longest = 1
  let run = 1
  for (let i = 1; i < sorted.length; i++) {
    if (addDays(sorted[i - 1], 1) === sorted[i]) {
      run += 1
      if (run > longest) longest = run
    } else {
      run = 1
    }
  }

  const today = todayISO()
  let cursor = active.has(today) ? today : addDays(today, -1)
  let current = 0
  while (active.has(cursor)) {
    current += 1
    cursor = addDays(cursor, -1)
  }

  return { current, longest }
}

export function computeTotals(logs) {
  let totalAdded = 0
  let totalDone = 0
  let activeDays = 0

  for (const log of logs) {
    if (isActiveDay(log)) activeDays += 1
    totalAdded += log.todos.length
    totalDone += log.todos.filter((t) => t.done).length
  }

  return { totalAdded, totalDone, activeDays }
}