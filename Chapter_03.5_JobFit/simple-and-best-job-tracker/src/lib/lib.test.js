import { describe, expect, it } from 'vitest'
import { mergeJobs, parseBackup, buildExport, backupIsStale } from './backup'
import { computeStats } from './stats'
import { buildSampleJobs } from './sample'
import { addDays, daysBetween } from './dates'

describe('backup helpers', () => {
  it('builds a versioned export', () => {
    const payload = buildExport([{ id: 'a' }])
    expect(payload.version).toBe(1)
    expect(payload.jobs).toHaveLength(1)
    expect(typeof payload.exportedAt).toBe('string')
  })

  it('rejects invalid JSON and shapes', () => {
    expect(parseBackup('not json').ok).toBe(false)
    expect(parseBackup(JSON.stringify({ version: 2, jobs: [] })).ok).toBe(false)
    expect(parseBackup(JSON.stringify({ version: 1, jobs: {} })).ok).toBe(false)
    expect(
      parseBackup(JSON.stringify({ version: 1, jobs: [{ id: 'x' }] })).ok,
    ).toBe(false)
  })

  it('accepts a valid backup', () => {
    const jobs = [
      { id: '1', company: 'A', title: 'B', status: 'applied' },
    ]
    const result = parseBackup(JSON.stringify({ version: 1, jobs }))
    expect(result.ok).toBe(true)
    expect(result.jobs).toHaveLength(1)
  })

  it('merges by id, preferring incoming', () => {
    const existing = [{ id: '1', company: 'Old' }]
    const incoming = [
      { id: '1', company: 'New' },
      { id: '2', company: 'Added' },
    ]
    const merged = mergeJobs(existing, incoming)
    expect(merged).toHaveLength(2)
    expect(merged.find((j) => j.id === '1').company).toBe('New')
  })

  it('flags a stale backup only when jobs exist', () => {
    expect(backupIsStale('', 0)).toBe(false)
    expect(backupIsStale('', 3)).toBe(true)
    const now = Date.now()
    const old = new Date(now - 31 * 86400000).toISOString()
    expect(backupIsStale(old, 3, now)).toBe(true)
    const fresh = new Date(now - 2 * 86400000).toISOString()
    expect(backupIsStale(fresh, 3, now)).toBe(false)
  })
})

describe('stats and sample data', () => {
  it('computes a funnel and interview rate', () => {
    const jobs = [
      { status: 'wishlist', statusHistory: [] },
      {
        status: 'interview',
        statusHistory: [{ status: 'applied' }, { status: 'interview' }],
      },
      {
        status: 'rejected',
        statusHistory: [{ status: 'interview' }, { status: 'rejected' }],
      },
      { status: 'offer', statusHistory: [{ status: 'offer' }] },
    ]
    const stats = computeStats(jobs)
    expect(stats.total).toBe(4)
    expect(stats.interviews).toBe(1)
    expect(stats.offers).toBe(1)
    expect(stats.rejected).toBe(1)
    expect(stats.interviewRate).toBe(100)
  })

  it('builds 13 sample jobs with the right follow-up states', () => {
    const today = '2026-06-15'
    const jobs = buildSampleJobs(today)
    expect(jobs).toHaveLength(13)
    const byCompany = Object.fromEntries(jobs.map((j) => [j.company, j]))
    expect(byCompany['Acme Robotics'].followUpDate).toBe(addDays(today, -2))
    expect(byCompany['Lumen Health'].followUpDate).toBe(today)
    expect(byCompany['BlueKite Systems'].followUpDate).toBe(addDays(today, 3))
    expect(byCompany['Zephyr Cloud'].followUpDate).toBe(
      addDays(byCompany['Zephyr Cloud'].appliedDate, 7),
    )
    expect(byCompany['Pixel Forge'].jobUrl).toBe('')
    expect(byCompany['Vertex Games'].statusHistory.map((h) => h.status)).toContain(
      'interview',
    )
    expect(jobs.every((j) => j.isSample)).toBe(true)
  })
})

describe('date helpers', () => {
  it('adds days and measures differences', () => {
    expect(addDays('2026-01-01', 7)).toBe('2026-01-08')
    expect(daysBetween('2026-01-01', '2026-01-11')).toBe(10)
  })
})
