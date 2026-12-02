import { useEffect, useMemo, useState } from 'react'
import { openDB } from 'idb'

const COLUMNS = [
  { id: 'Wishlist', accent: 'border-slate-400' },
  { id: 'Applied', accent: 'border-blue-500' },
  { id: 'Follow-up', accent: 'border-amber-500' },
  { id: 'Interview', accent: 'border-violet-500' },
  { id: 'Offer', accent: 'border-emerald-500' },
  { id: 'Rejected', accent: 'border-rose-500' },
]

const dbPromise = openDB('job-tracker', 1, {
  upgrade(db) {
    db.createObjectStore('jobs', { keyPath: 'id' })
  },
})

const today = () => new Date().toISOString().slice(0, 10)

function daysSince(date) {
  if (!date) return '—'
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000)
  if (days <= 0) return 'today'
  return `${days}d ago`
}

function emptyJob() {
  return {
    company: '',
    role: '',
    url: '',
    resume: '',
    dateApplied: today(),
    salary: '',
    notes: '',
    status: 'Wishlist',
  }
}

export default function App() {
  const [jobs, setJobs] = useState([])
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)
  const [dragId, setDragId] = useState(null)

  useEffect(() => {
    dbPromise.then((db) => db.getAll('jobs')).then(setJobs)
  }, [])

  async function save(job) {
    const db = await dbPromise
    await db.put('jobs', job)
    setJobs((prev) => {
      const exists = prev.some((j) => j.id === job.id)
      return exists ? prev.map((j) => (j.id === job.id ? job : j)) : [...prev, job]
    })
    setEditing(null)
  }

  async function remove(id) {
    if (!confirm('Delete this job?')) return
    await (await dbPromise).delete('jobs', id)
    setJobs((prev) => prev.filter((j) => j.id !== id))
  }

  async function move(id, status) {
    const job = jobs.find((j) => j.id === id)
    if (!job || job.status === status) return
    await save({ ...job, status })
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(jobs, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'job-tracker-backup.json'
    a.click()
  }

  async function importJson(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const data = JSON.parse(await file.text())
    if (!Array.isArray(data)) return alert('Expected an array of jobs')
    const db = await dbPromise
    for (const job of data) await db.put('jobs', job)
    setJobs(await db.getAll('jobs'))
    e.target.value = ''
  }

  const resumes = useMemo(
    () => [...new Set(jobs.map((j) => j.resume).filter(Boolean))],
    [jobs],
  )

  const visible = jobs.filter((j) => {
    const q = query.toLowerCase()
    return !q || j.company.toLowerCase().includes(q) || j.role.toLowerCase().includes(q)
  })

  return (
    <div className="min-h-full bg-slate-50 text-slate-800">
      <header className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <h1 className="mr-auto text-lg font-semibold">Job Tracker</h1>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search company or role…"
          className="w-56 rounded-md border border-slate-300 px-3 py-1.5 text-sm outline-none focus:border-blue-500"
        />
        <button onClick={exportJson} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100">
          Export
        </button>
        <label className="cursor-pointer rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100">
          Import
          <input type="file" accept="application/json" onChange={importJson} className="hidden" />
        </label>
        <button
          onClick={() => setEditing({ ...emptyJob(), id: crypto.randomUUID() })}
          className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
        >
          + Add Job
        </button>
      </header>

      <main className="grid gap-3 p-4 md:grid-cols-3 xl:grid-cols-6">
        {COLUMNS.map((col) => {
          const cards = visible.filter((j) => j.status === col.id)
          return (
            <section
              key={col.id}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => dragId && move(dragId, col.id)}
              className="flex max-h-[calc(100vh-8rem)] flex-col rounded-lg bg-slate-100 p-2"
            >
              <h2 className="mb-2 flex items-center justify-between px-1 text-sm font-semibold text-slate-600">
                {col.id}
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">{cards.length}</span>
              </h2>
              <div className="flex-1 space-y-2 overflow-y-auto">
                {cards.map((job) => (
                  <article
                    key={job.id}
                    draggable
                    onDragStart={() => setDragId(job.id)}
                    onDragEnd={() => setDragId(null)}
                    onClick={() => setEditing(job)}
                    className={`cursor-grab rounded-md border-l-4 bg-white p-2.5 shadow-sm transition hover:shadow ${col.accent}`}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <p className="text-sm font-semibold leading-tight">{job.company}</p>
                      {job.url && (
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          title="Open job posting"
                          className="text-xs text-blue-600 hover:underline"
                        >
                          in
                        </a>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">{job.role}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1 text-[11px] text-slate-500">
                      {job.resume && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5">{job.resume}</span>
                      )}
                      <span>{daysSince(job.dateApplied)}</span>
                    </div>
                    {job.salary && <p className="mt-1 text-[11px] text-emerald-600">{job.salary}</p>}
                  </article>
                ))}
                {cards.length === 0 && (
                  <p className="px-1 py-4 text-center text-xs text-slate-400">Drop cards here</p>
                )}
              </div>
            </section>
          )
        })}
      </main>

      {editing && (
        <JobForm
          job={editing}
          resumes={resumes}
          onClose={() => setEditing(null)}
          onSave={save}
          onDelete={() => remove(editing.id)}
        />
      )}
    </div>
  )
}

function JobForm({ job, resumes, onClose, onSave, onDelete }) {
  const [form, setForm] = useState(job)
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  function submit(e) {
    e.preventDefault()
    if (!form.company.trim() || !form.role.trim()) {
      setError('Company and role are required.')
      return
    }
    onSave({ ...form, company: form.company.trim(), role: form.role.trim() })
  }

  return (
    <div className="fixed inset-0 z-10 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
        className="w-full max-w-md space-y-3 rounded-lg bg-white p-5 shadow-xl"
      >
        <h2 className="text-base font-semibold">Job details</h2>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Company *">
            <input value={form.company} onChange={set('company')} className={inputClass} autoFocus />
          </Field>
          <Field label="Role *">
            <input value={form.role} onChange={set('role')} className={inputClass} />
          </Field>
        </div>
        <Field label="LinkedIn URL">
          <input value={form.url} onChange={set('url')} placeholder="https://linkedin.com/jobs/…" className={inputClass} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Resume">
            <input value={form.resume} onChange={set('resume')} list="resumes" className={inputClass} />
            <datalist id="resumes">
              {resumes.map((r) => <option key={r} value={r} />)}
            </datalist>
          </Field>
          <Field label="Date applied">
            <input type="date" value={form.dateApplied} onChange={set('dateApplied')} className={inputClass} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Salary range">
            <input value={form.salary} onChange={set('salary')} placeholder="₹25–30 LPA" className={inputClass} />
          </Field>
          <Field label="Status">
            <select value={form.status} onChange={set('status')} className={inputClass}>
              {COLUMNS.map((c) => <option key={c.id}>{c.id}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Notes">
          <textarea value={form.notes} onChange={set('notes')} rows={3} className={inputClass} />
        </Field>

        {error && <p className="text-sm text-rose-600">{error}</p>}

        <div className="flex items-center gap-2 pt-1">
          {job.company && (
            <button type="button" onClick={onDelete} className="mr-auto text-sm text-rose-600 hover:underline">
              Delete
            </button>
          )}
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-100">
            Cancel
          </button>
          <button type="submit" className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700">
            Save
          </button>
        </div>
      </form>
    </div>
  )
}

const inputClass =
  'w-full rounded-md border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-blue-500'

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      {children}
    </label>
  )
}
