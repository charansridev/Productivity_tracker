import { uid } from './uid'

const DAYS_KEY = 'nothing_productivity.logs.v1'
const RECURRING_KEY = 'nothing_productivity.recurring.v1'

function sanitizeTodo(t) {
  if (t && typeof t === 'object' && typeof t.text === 'string' && t.text.trim().length > 0) {
    return {
      id: typeof t.id === 'string' ? t.id : uid(),
      text: t.text.trim(),
      done: Boolean(t.done),
      addedAt: typeof t.addedAt === 'string' ? t.addedAt : null,
      completedAt: typeof t.completedAt === 'string' ? t.completedAt : null,
      kind: ['single', 'recurring', 'daily'].includes(t.kind) ? t.kind : 'single',
      slug: typeof t.slug === 'string' ? t.slug : null
    }
  }
  return null
}

function sanitizeDays(raw) {
  const map = {}
  if (raw && typeof raw === 'object') {
    for (const [date, entry] of Object.entries(raw)) {
      const todos = []

      if (Array.isArray(entry?.activities)) {
        for (const a of entry.activities) {
          if (typeof a === 'string' && a.trim().length > 0) {
            todos.push({ id: uid(), text: a.trim(), done: true, addedAt: null, completedAt: null, kind: 'single' })
          }
        }
      }

      if (Array.isArray(entry?.todos)) {
        for (const t of entry.todos) {
          const clean = sanitizeTodo(t)
          if (clean) todos.push(clean)
        }
      }

      const recurring = {}
      if (entry?.recurring && typeof entry.recurring === 'object') {
        for (const [id, at] of Object.entries(entry.recurring)) {
          if (typeof at === 'string' && at.length > 0) recurring[id] = at
        }
      }

      if (todos.length > 0 || Object.keys(recurring).length > 0) {
        map[date] = { todos, recurring }
      }
    }
  }
  return map
}

function sanitizeRecurring(raw) {
  const list = []
  if (Array.isArray(raw)) {
    for (const d of raw) {
      if (d && typeof d.text === 'string' && d.text.trim().length > 0) {
        list.push({
          id: typeof d.id === 'string' ? d.id : uid(),
          text: d.text.trim(),
          frequency: ['daily', 'weekly', 'monthly'].includes(d.frequency) ? d.frequency : 'daily',
          weekdays: Array.isArray(d.weekdays)
            ? [...new Set(d.weekdays)].filter((n) => Number.isInteger(n) && n >= 0 && n <= 6)
            : [],
          dayOfMonth: Number.isInteger(d.dayOfMonth) && d.dayOfMonth >= 1 && d.dayOfMonth <= 31 ? d.dayOfMonth : 1,
          startDate: typeof d.startDate === 'string' ? d.startDate : null,
          createdAt: typeof d.createdAt === 'string' ? d.createdAt : null
        })
      }
    }
  }
  return list
}

export function loadAll() {
  try {
    return {
      days: sanitizeDays(JSON.parse(localStorage.getItem(DAYS_KEY) || '{}')),
      recurring: sanitizeRecurring(JSON.parse(localStorage.getItem(RECURRING_KEY) || '[]'))
    }
  } catch {
    return { days: {}, recurring: [] }
  }
}

export function saveDays(days) {
  localStorage.setItem(DAYS_KEY, JSON.stringify(days))
}

export function saveRecurring(list) {
  localStorage.setItem(RECURRING_KEY, JSON.stringify(list))
}