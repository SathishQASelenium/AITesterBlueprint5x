import { useEffect, useState } from 'react'
import { STATUSES, STATUS_LABELS } from '../constants'
import { daysBetween, formatDate, formatDateTime } from '../lib/dates'
import { CloseIcon } from './Icons'
import JobLink from './JobLink'

export default function DetailDrawer({ job, onClose, onSaveNotes, onEdit, onDelete }) {
  const [notes, setNotes] = useState(job?.notes || '')
  const [saved, setSaved] = useState(true)

  useEffect(() => {
    setNotes(job?.notes || '')
    setSaved(true)
  }, [job?.id, job?.notes])

  useEffect(() => {
    if (!job) return undefined
    function onKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const original = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = original
    }
  }, [job, onClose])

  if (!job) return null

  const status = STATUSES.find((s) => s.id === job.status)
  const history = job.statusHistory || []

  function saveNotes() {
    onSaveNotes(job.id, notes)
    setSaved(true)
  }

  return (
    <div className="fixed inset-0 z-[65] flex justify-end" role="presentation">
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className="relative flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        data-testid="detail-drawer"
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="min-w-0">
            <span
              className={`mb-2 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300`}
            >
              <span className={`h-2 w-2 rounded-full ${status?.dot}`} />
              {STATUS_LABELS[job.status]}
            </span>
            <h2
              id="drawer-title"
              className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {job.company}
            </h2>
            <p className="truncate text-sm text-slate-600 dark:text-slate-400">
              {job.title}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="Close details"
            onClick={onClose}
          >
            <CloseIcon />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
            <Detail label="Resume" value={job.resume || '—'} />
            <Detail label="Source" value={job.source || '—'} />
            <Detail
              label="Applied"
              value={job.appliedDate ? formatDate(job.appliedDate) : '—'}
            />
            <Detail
              label="Follow-up"
              value={job.followUpDate ? formatDate(job.followUpDate) : '—'}
            />
            <Detail label="Salary" value={job.salaryRange || '—'} />
            <Detail label="Saved" value={formatDate(job.createdAt?.slice(0, 10))} />
          </dl>

          <JobLink job={job} variant="button" />

          <div>
            <label className="field-label" htmlFor="drawer-notes">
              Notes
            </label>
            <textarea
              id="drawer-notes"
              rows={5}
              className="input resize-y"
              value={notes}
              onChange={(event) => {
                setNotes(event.target.value)
                setSaved(false)
              }}
              placeholder="Recruiter name, referral info, interview feedback..."
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                {saved ? 'Saved' : 'Unsaved changes'}
              </span>
              <button
                type="button"
                className="btn btn-primary py-1"
                onClick={saveNotes}
                disabled={saved}
              >
                Save notes
              </button>
            </div>
          </div>

          <div>
            <h3 className="field-label">Timeline</h3>
            <ol className="space-y-3 border-l border-slate-200 pl-4 dark:border-slate-700">
              {history.map((entry, index) => {
                const previous = history[index - 1]
                const gap = previous
                  ? daysBetween(previous.at.slice(0, 10), entry.at.slice(0, 10))
                  : null
                return (
                  <li key={`${entry.status}-${entry.at}`} className="relative text-sm">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-indigo-400 ring-2 ring-white dark:ring-slate-900" />
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {STATUS_LABELS[entry.status] || entry.status}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {formatDateTime(entry.at)}
                      {gap != null && gap > 0
                        ? ` · ${gap} day${gap === 1 ? '' : 's'} later`
                        : ''}
                    </p>
                  </li>
                )
              })}
              {history.length === 0 && (
                <li className="text-xs text-slate-400">No history yet.</li>
              )}
            </ol>
          </div>
        </div>

        <footer className="flex items-center justify-between gap-2 border-t border-slate-200 px-5 py-3 dark:border-slate-800">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onDelete(job)}
          >
            Delete
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onEdit(job)}>
            Edit job
          </button>
        </footer>
      </aside>
    </div>
  )
}

function Detail({ label, value }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </dt>
      <dd className="mt-0.5 text-slate-800 dark:text-slate-200">{value}</dd>
    </div>
  )
}
