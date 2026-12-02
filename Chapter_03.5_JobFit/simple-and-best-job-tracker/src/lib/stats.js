import { toDateISO, weekStart } from './dates'

export function computeStats(jobs) {
  const total = jobs.length
  const applied = jobs.filter((j) => j.status === 'applied').length
  const interviews = jobs.filter((j) => j.status === 'interview').length
  const offers = jobs.filter((j) => j.status === 'offer').length
  const rejected = jobs.filter((j) => j.status === 'rejected').length
  const nonWishlist = jobs.filter((j) => j.status !== 'wishlist')
  const reached = nonWishlist.filter((j) =>
    (j.statusHistory || []).some(
      (h) => h.status === 'interview' || h.status === 'offer',
    ),
  )
  const interviewRate =
    nonWishlist.length === 0
      ? 0
      : Math.round((reached.length / nonWishlist.length) * 100)
  return { total, applied, interviews, offers, rejected, interviewRate }
}

export function filterJobs(jobs, query) {
  const q = query.trim().toLowerCase()
  if (!q) return jobs
  return jobs.filter(
    (j) =>
      j.company.toLowerCase().includes(q) || j.title.toLowerCase().includes(q),
  )
}

export function sortJobs(jobs, sortMode) {
  if (sortMode === 'manual') return jobs
  const sorted = [...jobs]
  if (sortMode === 'newest') {
    sorted.sort((a, b) => value(b) - value(a))
  } else if (sortMode === 'oldest') {
    sorted.sort((a, b) => value(a) - value(b))
  }
  return sorted
  function value(job) {
    const source = job.appliedDate || job.createdAt
    const time = job.appliedDate
      ? new Date(`${job.appliedDate}T00:00:00`).getTime()
      : new Date(source).getTime()
    return Number.isNaN(time) ? 0 : time
  }
}

export function groupByStatus(jobs, sortMode) {
  const map = {}
  for (const status of ['wishlist', 'applied', 'followup', 'interview', 'offer', 'rejected']) {
    map[status] = sortJobs(
      jobs.filter((j) => j.status === status),
      sortMode,
    ).sort((a, b) => {
      if (sortMode !== 'manual') return 0
      return (a.order ?? 0) - (b.order ?? 0)
    })
  }
  return map
}

export function buildInsights(jobs) {
  const nonWishlist = jobs.filter((j) => j.status !== 'wishlist')
  const appliedCount = nonWishlist.length
  const interviewCount = nonWishlist.filter((j) =>
    (j.statusHistory || []).some(
      (h) => h.status === 'interview' || h.status === 'offer',
    ),
  ).length
  const offerCount = jobs.filter((j) => j.status === 'offer').length
  const funnel = [
    { label: 'Applied', count: appliedCount },
    { label: 'Interview', count: interviewCount },
    { label: 'Offer', count: offerCount },
  ]

  const weeks = {}
  for (const job of nonWishlist) {
    const base = job.appliedDate || toDateISO(new Date(job.createdAt))
    const key = weekStart(base)
    if (!key) continue
    weeks[key] = (weeks[key] || 0) + 1
  }
  const perWeek = Object.entries(weeks)
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([week, count]) => ({ week, count }))

  const byResume = rateBy(nonWishlist, (j) => j.resume || 'Unspecified')
  const bySource = rateBy(nonWishlist, (j) => j.source || 'Unspecified')

  return { funnel, appliedCount, perWeek, byResume, bySource }
}

function rateBy(jobs, keyFn) {
  const groups = {}
  for (const job of jobs) {
    const key = keyFn(job)
    if (!groups[key]) groups[key] = { total: 0, reached: 0 }
    groups[key].total += 1
    if (
      (job.statusHistory || []).some(
        (h) => h.status === 'interview' || h.status === 'offer',
      )
    ) {
      groups[key].reached += 1
    }
  }
  return Object.entries(groups)
    .map(([label, { total, reached }]) => ({
      label,
      total,
      reached,
      rate: total ? Math.round((reached / total) * 100) : 0,
    }))
    .sort((a, b) => b.total - a.total)
}
