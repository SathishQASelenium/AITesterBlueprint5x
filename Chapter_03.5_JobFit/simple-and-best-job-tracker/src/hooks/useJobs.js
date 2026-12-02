import { useCallback, useEffect, useRef, useState } from 'react'
import {
  addJob as dbAdd,
  bulkAdd as dbBulkAdd,
  clearAll as dbClear,
  deleteJob as dbDelete,
  getAllJobs,
  isDbAvailable,
  removeSampleJobs as dbRemoveSamples,
  updateJob as dbUpdate,
} from '../db'
import { createJobModel } from '../lib/sample'
import { normalizeJob, normalizeJobs, needsMigration } from '../lib/migrate'
import { addDays, toDateISO } from '../lib/dates'

function statusTransition(current, toStatus, now, today) {
  const next = { ...current, updatedAt: now, status: toStatus }
  next.statusHistory = [
    ...(current.statusHistory || []),
    { status: toStatus, at: now },
  ]
  if (current.status === 'wishlist' && toStatus !== 'wishlist') {
    if (!current.appliedDate) next.appliedDate = today
    if (!current.followUpDate) next.followUpDate = addDays(next.appliedDate, 7)
  }
  if (toStatus === 'wishlist') {
    next.appliedDate = ''
    next.followUpDate = ''
    next.statusHistory = [{ status: 'wishlist', at: now }]
  }
  return next
}

export function useJobs({ onError } = {}) {
  const [jobs, setJobs] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [dbAvailable, setDbAvailable] = useState(true)
  const jobsRef = useRef(jobs)
  jobsRef.current = jobs

  const fail = useCallback(
    (message, rollback) => {
      rollback?.()
      onError?.(message)
    },
    [onError],
  )

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        if (navigator.storage?.persist) {
          navigator.storage.persist().catch(() => {})
        }
        const all = await getAllJobs()
        if (cancelled) return
        const migrated = normalizeJobs(all)
        setJobs(migrated)
        setDbAvailable(isDbAvailable())

        const stale = all.filter(needsMigration).map(normalizeJob)
        if (stale.length > 0) {
          await dbBulkAdd(stale).catch(() => {})
        }
      } catch (error) {
        console.error(error)
        if (cancelled) return
        setDbAvailable(false)
      } finally {
        if (!cancelled) setLoaded(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  const persistAdd = useCallback(
    async (job) => {
      const previous = jobsRef.current
      setJobs([...previous, job])
      try {
        await dbAdd(job)
      } catch (error) {
        console.error(error)
        fail('Could not save the job. Reverted.', () => setJobs(previous))
      }
    },
    [fail],
  )

  const persistUpdate = useCallback(
    async (job) => {
      const previous = jobsRef.current
      setJobs(previous.map((j) => (j.id === job.id ? job : j)))
      try {
        await dbUpdate(job)
      } catch (error) {
        console.error(error)
        fail('Could not update the job. Reverted.', () => setJobs(previous))
      }
    },
    [fail],
  )

  const persistDelete = useCallback(
    async (id) => {
      const previous = jobsRef.current
      setJobs(previous.filter((j) => j.id !== id))
      try {
        await dbDelete(id)
      } catch (error) {
        console.error(error)
        fail('Could not delete the job. Reverted.', () => setJobs(previous))
      }
    },
    [fail],
  )

  const createJob = useCallback(
    async (input) => {
      const job = createJobModel(input)
      job.order = jobsRef.current.filter((j) => j.status === job.status).length
      await persistAdd(job)
      return job
    },
    [persistAdd],
  )

  const moveJob = useCallback(
    async (id, toStatus, targetIndex) => {
      const current = jobsRef.current.find((j) => j.id === id)
      if (!current) return null
      const now = new Date().toISOString()
      const today = toDateISO()

      const next =
        toStatus === current.status
          ? { ...current, updatedAt: now }
          : statusTransition(current, toStatus, now, today)

      const column = jobsRef.current
        .filter((j) => j.status === toStatus && j.id !== id)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      const insertAt =
        targetIndex == null
          ? column.length
          : Math.min(Math.max(targetIndex, 0), column.length)
      column.splice(insertAt, 0, next)

      const orderMap = new Map(column.map((j, index) => [j.id, index]))
      next.order = orderMap.get(id)

      const previous = jobsRef.current
      setJobs(
        previous.map((j) => {
          if (j.id === id) return next
          if (orderMap.has(j.id)) return { ...j, order: orderMap.get(j.id) }
          return j
        }),
      )

      try {
        await Promise.all(
          column.map((j) => dbUpdate(j.id === id ? next : j)),
        )
      } catch (error) {
        console.error(error)
        fail('Could not move the job. Reverted.', () => setJobs(previous))
      }
      return next
    },
    [fail],
  )

  const saveJob = useCallback(
    async (id, patch, newStatus) => {
      const current = jobsRef.current.find((j) => j.id === id)
      if (!current) return null
      const now = new Date().toISOString()
      const today = toDateISO()

      let next = { ...current, ...patch, updatedAt: now }
      const statusChanged = newStatus && newStatus !== current.status
      if (statusChanged) {
        next = statusTransition(next, newStatus, now, today)
        next.order = jobsRef.current.filter(
          (j) => j.status === newStatus,
        ).length
      }
      await persistUpdate(next)
      return next
    },
    [persistUpdate],
  )

  const updateFields = useCallback(
    (id, patch) => saveJob(id, patch),
    [saveJob],
  )

  const restoreJob = useCallback(
    async (job) => {
      const exists = jobsRef.current.some((j) => j.id === job.id)
      if (exists) await persistUpdate(job)
      else await persistAdd(job)
    },
    [persistAdd, persistUpdate],
  )

  const loadSamples = useCallback(
    async (sampleJobs) => {
      const existingIds = new Set(jobsRef.current.map((j) => j.id))
      const fresh = sampleJobs.filter((j) => !existingIds.has(j.id))
      if (fresh.length === 0) return 0
      const previous = jobsRef.current
      setJobs([...previous, ...fresh])
      try {
        await dbBulkAdd(fresh)
      } catch (error) {
        console.error(error)
        fail('Could not load sample data. Reverted.', () =>
          setJobs(previous),
        )
        return 0
      }
      return fresh.length
    },
    [fail],
  )

  const removeSamples = useCallback(async () => {
    const previous = jobsRef.current
    setJobs(previous.filter((j) => !j.isSample))
    try {
      await dbRemoveSamples()
    } catch (error) {
      console.error(error)
      fail('Could not remove sample data. Reverted.', () =>
        setJobs(previous),
      )
    }
  }, [fail])

  const clearAllJobs = useCallback(async () => {
    const previous = jobsRef.current
    setJobs([])
    try {
      await dbClear()
    } catch (error) {
      console.error(error)
      fail('Could not clear data. Reverted.', () => setJobs(previous))
    }
  }, [fail])

  const replaceAll = useCallback(
    async (incoming) => {
      const previous = jobsRef.current
      setJobs(incoming)
      try {
        await dbClear()
        await dbBulkAdd(incoming)
      } catch (error) {
        console.error(error)
        fail('Could not import data. Reverted.', () => setJobs(previous))
      }
    },
    [fail],
  )

  const mergeAll = useCallback(
    async (incoming) => {
      const previous = jobsRef.current
      const merged = [...previous]
      const index = new Map(merged.map((job, i) => [job.id, i]))
      for (const job of incoming) {
        if (index.has(job.id)) merged[index.get(job.id)] = job
        else {
          index.set(job.id, merged.length)
          merged.push(job)
        }
      }
      setJobs(merged)
      try {
        await dbBulkAdd(incoming)
      } catch (error) {
        console.error(error)
        fail('Could not import data. Reverted.', () => setJobs(previous))
      }
    },
    [fail],
  )

  return {
    jobs,
    loaded,
    dbAvailable,
    createJob,
    updateFields,
    saveJob,
    moveJob,
    persistDelete,
    restoreJob,
    loadSamples,
    removeSamples,
    clearAllJobs,
    replaceAll,
    mergeAll,
  }
}
