export function pad(n) {
  return String(n).padStart(2, '0')
}

export function formatDate(date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function parseISO(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return { y, m, d }
}

export function toDate(iso) {
  const { y, m, d } = parseISO(iso)
  return new Date(y, m - 1, d)
}

export function todayISO() {
  return formatDate(new Date())
}

export function addDays(iso, n) {
  const date = toDate(iso)
  date.setDate(date.getDate() + n)
  return formatDate(date)
}

export function weekdayOf(iso) {
  return toDate(iso).getDay()
}

export function longLabel(iso) {
  return toDate(iso).toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export function shortLabel(iso) {
  return toDate(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  })
}

export function monthLabel(iso) {
  return toDate(iso).toLocaleDateString('en-US', { month: 'short' })
}

export function nowStamp() {
  const d = new Date()
  return `${formatDate(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

export function timeHM(stamp) {
  if (!stamp) return '--:--'
  const d = new Date(stamp)
  if (Number.isNaN(d.getTime())) return '--:--'
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function buildYearGrid() {
  const today = todayISO()
  const start = addDays(today, -363)
  const first = addDays(start, -weekdayOf(start))

  const weeks = []
  let cursor = first

  while (cursor <= today) {
    const week = []
    for (let i = 0; i < 7; i++) {
      week.push(cursor)
      cursor = addDays(cursor, 1)
    }
    weeks.push(week)
  }

  return { weeks, first, today }
}