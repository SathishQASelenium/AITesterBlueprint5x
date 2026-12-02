import { normalizeJobs } from './migrate'

const BACKUP_VERSION = 1

export function buildExport(jobs, now = new Date()) {
  return {
    version: BACKUP_VERSION,
    exportedAt: now.toISOString(),
    jobs,
  }
}

export function exportFilename(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `job-tracker-${y}-${m}-${d}.json`
}

const REQUIRED = ['id', 'company', 'title', 'status']

export function parseBackup(text) {
  let data
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' }
  }
  if (!data || typeof data !== 'object') {
    return { ok: false, error: 'Unexpected file contents.' }
  }
  if (data.version !== BACKUP_VERSION) {
    return { ok: false, error: `Unsupported backup version: ${data.version}` }
  }
  if (!Array.isArray(data.jobs)) {
    return { ok: false, error: 'The backup has no jobs array.' }
  }
  for (const job of data.jobs) {
    if (!job || typeof job !== 'object') {
      return { ok: false, error: 'A job entry is malformed.' }
    }
    for (const key of REQUIRED) {
      if (!(key in job)) {
        return { ok: false, error: `A job is missing "${key}".` }
      }
    }
  }
  return {
    ok: true,
    jobs: normalizeJobs(data.jobs),
    exportedAt: data.exportedAt || '',
  }
}

export function mergeJobs(existing, incoming) {
  const byId = new Map(existing.map((job) => [job.id, job]))
  for (const job of incoming) {
    byId.set(job.id, job)
  }
  return [...byId.values()]
}

export const BACKUP_LIMIT_DAYS = 30

export function backupIsStale(lastBackupAt, jobCount, now = Date.now()) {
  if (!jobCount) return false
  if (!lastBackupAt) return true
  const then = new Date(lastBackupAt).getTime()
  if (Number.isNaN(then)) return true
  return now - then > BACKUP_LIMIT_DAYS * 86400000
}
