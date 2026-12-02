import { openDB } from 'idb'

const DB_NAME = 'job-tracker'
const DB_VERSION = 1
const STORE = 'jobs'

let dbPromise = null
let available = true

export function isDbAvailable() {
  return available
}

function getDB() {
  if (typeof indexedDB === 'undefined') {
    available = false
    return Promise.reject(new Error('IndexedDB is not available in this browser'))
  }
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore(STORE, { keyPath: 'id' })
        store.createIndex('status', 'status')
        store.createIndex('createdAt', 'createdAt')
      },
    }).catch((error) => {
      available = false
      throw error
    })
  }
  return dbPromise
}

export async function getAllJobs() {
  const db = await getDB()
  return db.getAll(STORE)
}

export async function getJobsByStatus(status) {
  const db = await getDB()
  return db.getAllFromIndex(STORE, 'status', status)
}

export async function addJob(job) {
  const db = await getDB()
  await db.add(STORE, job)
  return job
}

export async function updateJob(job) {
  const db = await getDB()
  await db.put(STORE, job)
  return job
}

export async function deleteJob(id) {
  const db = await getDB()
  await db.delete(STORE, id)
}

export async function bulkAdd(jobs) {
  const db = await getDB()
  const tx = db.transaction(STORE, 'readwrite')
  await Promise.all([...jobs.map((job) => tx.store.put(job)), tx.done])
  return jobs
}

export async function clearAll() {
  const db = await getDB()
  await db.clear(STORE)
}

export async function removeSampleJobs() {
  const db = await getDB()
  const tx = db.transaction(STORE, 'readwrite')
  const all = await tx.store.getAll()
  const samples = all.filter((job) => job.isSample)
  await Promise.all([...samples.map((job) => tx.store.delete(job.id)), tx.done])
  return samples.length
}

export async function resetDbConnection() {
  if (dbPromise) {
    try {
      const db = await dbPromise
      db.close()
    } catch {
      /* ignore */
    }
  }
  dbPromise = null
  available = true
}
