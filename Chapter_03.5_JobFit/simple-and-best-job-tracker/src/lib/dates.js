export function toDateISO(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function parseDateISO(value) {
  if (!value) return null
  const [y, m, d] = String(value).split('-').map(Number)
  if (!y || !m || !d) return null
  return new Date(y, m - 1, d)
}

export function addDays(dateISO, days) {
  const date = parseDateISO(dateISO)
  if (!date) return ''
  date.setDate(date.getDate() + days)
  return toDateISO(date)
}

export function daysBetween(fromISO, toISO) {
  const from = parseDateISO(fromISO)
  const to = parseDateISO(toISO)
  if (!from || !to) return 0
  return Math.round((to.getTime() - from.getTime()) / 86400000)
}

export function daysAgo(dateISO, todayISO = toDateISO()) {
  return daysBetween(dateISO, todayISO)
}

export function formatDate(dateISO, options) {
  const date = parseDateISO(dateISO)
  if (!date) return ''
  return date.toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  })
}

export function formatDateTime(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function weekStart(dateISO) {
  const date = parseDateISO(dateISO)
  if (!date) return ''
  const day = date.getDay()
  const diff = (day + 6) % 7
  date.setDate(date.getDate() - diff)
  return toDateISO(date)
}
