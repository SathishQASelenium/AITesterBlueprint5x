import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { daysAgo, formatDate, toDateISO } from '../lib/dates'
import { STATUSES } from '../constants'
import { AlertIcon, ClockIcon, TrashIcon } from './Icons'
import JobLink from './JobLink'

function followUpState(job, todayISO) {
  if (!job.followUpDate) return null
  const diff = -daysAgo(job.followUpDate, todayISO)
  if (diff < 0) return { tone: 'overdue', text: 'Overdue' }
  if (diff === 0) return { tone: 'due', text: 'Follow up today' }
  if (diff === 1) return { tone: 'upcoming', text: 'Follow up in 1 day' }
  return { tone: 'upcoming', text: `Follow up in ${diff} days` }
}

function isStale(job, todayISO) {
  if (job.status !== 'applied') return false
  const reference = job.appliedDate || toDateISO(new Date(job.createdAt))
  return daysAgo(reference, todayISO) >= 14
}

export default function JobCard({ job, onOpen, onDelete }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: job.id, data: { job } })

  const status = STATUSES.find((s) => s.id === job.status)
  const todayISO = toDateISO()
  const followUp = followUpState(job, todayISO)
  const stale = isStale(job, todayISO)
  const ageText =
    job.status === 'wishlist' || !job.appliedDate
      ? `Saved ${daysAgo(toDateISO(new Date(job.createdAt)), todayISO)}d ago`
      : `Applied ${daysAgo(job.appliedDate, todayISO)}d ago`

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-testid="job-card"
      data-job-id={job.id}
      data-status={job.status}
      className={`group relative rounded-xl border border-slate-200 border-l-4 bg-white p-3 shadow-sm transition hover:shadow-md dark:border-slate-700 dark:bg-slate-800 ${
        status?.accent || ''
      } ${isDragging ? 'ring-2 ring-indigo-400' : ''}`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="mt-0.5 cursor-grab touch-none rounded p-1 text-slate-300 hover:bg-slate-100 hover:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 active:cursor-grabbing dark:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-300"
          aria-label={`Drag ${job.company} ${job.title}`}
          data-testid="drag-handle"
          {...attributes}
          {...listeners}
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden="true">
            <circle cx="7" cy="5" r="1.5" />
            <circle cx="13" cy="5" r="1.5" />
            <circle cx="7" cy="10" r="1.5" />
            <circle cx="13" cy="10" r="1.5" />
            <circle cx="7" cy="15" r="1.5" />
            <circle cx="13" cy="15" r="1.5" />
          </svg>
        </button>

        <button
          type="button"
          className="min-w-0 flex-1 rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          onClick={() => onOpen(job)}
          aria-label={`Open details for ${job.company} ${job.title}`}
        >
          <h3 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {job.company}
          </h3>
          <p className="mt-0.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
            {job.title}
          </p>
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          <JobLink job={job} />
          <button
            type="button"
            aria-label={`Delete ${job.company} ${job.title}`}
            className="icon-btn h-7 w-7 opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
            onClick={() => onDelete(job)}
          >
            <TrashIcon className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-1.5 pl-7">
        {job.resume && <span className="chip">{job.resume}</span>}
        <span className="text-[11px] text-slate-500 dark:text-slate-400">
          {ageText}
        </span>
      </div>

      {(followUp || stale) && (
        <div className="mt-2 flex flex-wrap gap-1.5 pl-7">
          {followUp && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${
                followUp.tone === 'overdue'
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300'
                  : followUp.tone === 'due'
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
              }`}
            >
              <ClockIcon className="h-3 w-3" />
              {followUp.text}
            </span>
          )}
          {stale && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-medium text-orange-700 dark:bg-orange-900/40 dark:text-orange-300">
              <AlertIcon className="h-3 w-3" />
              Stale
            </span>
          )}
        </div>
      )}

      {job.followUpDate && (
        <p className="mt-2 pl-7 text-[11px] text-slate-400 dark:text-slate-500">
          Follow-up: {formatDate(job.followUpDate)}
        </p>
      )}
    </article>
  )
}
