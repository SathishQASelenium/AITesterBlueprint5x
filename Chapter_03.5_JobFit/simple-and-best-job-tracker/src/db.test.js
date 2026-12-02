import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  addJob,
  bulkAdd,
  clearAll,
  deleteJob,
  getAllJobs,
  removeSampleJobs,
  updateJob,
} from './db'

let counter = 0
function makeJob(overrides = {}) {
  counter += 1
  return {
    id: `job-${counter}`,
    company: `Company ${counter}`,
    title: 'SDET',
    status: 'wishlist',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    statusHistory: [{ status: 'wishlist', at: new Date().toISOString() }],
    isSample: false,
    ...overrides,
  }
}

beforeEach(async () => {
  await clearAll()
})

describe('db layer', () => {
  it('adds and reads a job', async () => {
    const job = makeJob()
    await addJob(job)
    const all = await getAllJobs()
    expect(all).toHaveLength(1)
    expect(all[0]).toMatchObject({ id: job.id, company: job.company })
  })

  it('updates an existing job', async () => {
    const job = makeJob()
    await addJob(job)
    await updateJob({ ...job, company: 'Renamed', status: 'applied' })
    const all = await getAllJobs()
    expect(all[0].company).toBe('Renamed')
    expect(all[0].status).toBe('applied')
  })

  it('deletes a job by id', async () => {
    const job = makeJob()
    await addJob(job)
    await deleteJob(job.id)
    expect(await getAllJobs()).toHaveLength(0)
  })

  it('bulk adds many jobs', async () => {
    await bulkAdd([makeJob(), makeJob(), makeJob()])
    expect(await getAllJobs()).toHaveLength(3)
  })

  it('removes only sample jobs', async () => {
    await bulkAdd([
      makeJob({ isSample: true }),
      makeJob({ isSample: true }),
      makeJob({ isSample: false }),
    ])
    const removed = await removeSampleJobs()
    const remaining = await getAllJobs()
    expect(removed).toBe(2)
    expect(remaining).toHaveLength(1)
    expect(remaining[0].isSample).toBe(false)
  })

  it('clears everything', async () => {
    await bulkAdd([makeJob(), makeJob()])
    await clearAll()
    expect(await getAllJobs()).toHaveLength(0)
  })
})
