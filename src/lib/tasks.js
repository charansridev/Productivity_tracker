import { toDate, weekdayOf } from './dates'

const WEEKDAY_SHORT = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export function isScheduled(def, iso) {
  if (def.startDate && iso < def.startDate) return false
  if (def.frequency === 'weekly') return def.weekdays.includes(weekdayOf(iso))
  if (def.frequency === 'monthly') return toDate(iso).getDate() === def.dayOfMonth
  return true
}

export function scheduleLabel(def) {
  if (def.frequency === 'weekly') return def.weekdays.map((d) => WEEKDAY_SHORT[d]).join('')
  if (def.frequency === 'monthly') return `MONTHLY ${def.dayOfMonth}`
  return 'DAILY'
}

export function dayTodos(iso, dayEntry, recurring) {
  const singles = (dayEntry?.todos ?? []).map((t) => ({ ...t }))

  const instances = (recurring ?? [])
    .filter((def) => isScheduled(def, iso))
    .map((def) => {
      const completedAt = dayEntry?.recurring?.[def.id] ?? null
      return {
        id: `recur-${def.id}`,
        recurringId: def.id,
        kind: 'recurring',
        text: def.text,
        done: Boolean(completedAt),
        addedAt: def.createdAt,
        completedAt,
        schedule: scheduleLabel(def)
      }
    })

  return [...singles, ...instances]
}

export function dayCounts(days, recurring, iso) {
  const todos = dayTodos(iso, days[iso], recurring)
  return {
    done: todos.filter((t) => t.done).length,
    total: todos.length
  }
}