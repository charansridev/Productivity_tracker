const KEY = 'nothing_productivity.logs.v1'

function sanitizeTodo(t) {
  if (t && typeof t === 'object' && typeof t.text === 'string' && t.text.trim().length > 0) {
    return {
      text: t.text.trim(),
      done: Boolean(t.done),
      addedAt: typeof t.addedAt === 'string' ? t.addedAt : null,
      completedAt: typeof t.completedAt === 'string' ? t.completedAt : null
    }
  }
  return null
}

function sanitize(raw) {
  const map = {}
  if (raw && typeof raw === 'object') {
    for (const [date, entry] of Object.entries(raw)) {
      const todos = []

      if (Array.isArray(entry?.activities)) {
        for (const a of entry.activities) {
          if (typeof a === 'string' && a.trim().length > 0) {
            todos.push({ text: a.trim(), done: true, addedAt: null, completedAt: null })
          }
        }
      }

      if (Array.isArray(entry?.todos)) {
        for (const t of entry.todos) {
          const clean = sanitizeTodo(t)
          if (clean) todos.push(clean)
        }
      }

      if (todos.length > 0) {
        map[date] = { todos }
      }
    }
  }
  return map
}

export function loadAll() {
  try {
    const raw = localStorage.getItem(KEY)
    return sanitize(raw ? JSON.parse(raw) : {})
  } catch {
    return {}
  }
}

export function saveAll(map) {
  localStorage.setItem(KEY, JSON.stringify(map))
}

export function toList(map) {
  return Object.keys(map)
    .sort()
    .map((date) => ({ date, todos: map[date].todos }))
}

export function completedCountFor(map, date) {
  return map[date]?.todos?.filter((t) => t.done).length ?? 0
}

export function totalCountFor(map, date) {
  return map[date]?.todos?.length ?? 0
}