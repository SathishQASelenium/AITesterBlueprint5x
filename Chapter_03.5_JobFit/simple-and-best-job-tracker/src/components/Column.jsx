import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import JobCard from './JobCard'

export default function Column({ status, jobs, onOpen, onDelete }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${status.id}`,
    data: { status: status.id },
  })

  return (
    <section
      data-testid={`column-${status.id}`}
      aria-label={`${status.label} column`}
      className={`flex h-full min-h-0 w-72 shrink-0 flex-col rounded-2xl border border-slate-200 bg-slate-100/60 dark:border-slate-800 dark:bg-slate-900/50 ${
        status.muted ? 'opacity-90' : ''
      }`}
    >
      <header className="flex items-center justify-between gap-2 border-b border-slate-200 px-3 py-2.5 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${status.dot}`} />
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {status.label}
          </h2>
        </div>
        <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-400">
          {jobs.length}
        </span>
      </header>

      <div
        ref={setNodeRef}
        className={`flex-1 space-y-2 overflow-y-auto p-2 transition ${
          isOver ? `ring-2 ring-inset ${status.ring}` : ''
        }`}
      >
        <SortableContext
          items={jobs.map((job) => job.id)}
          strategy={verticalListSortingStrategy}
        >
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onOpen={onOpen}
              onDelete={onDelete}
            />
          ))}
        </SortableContext>
        {jobs.length === 0 && (
          <div className="flex h-24 items-center justify-center rounded-xl border-2 border-dashed border-slate-300 text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
            Drop a job here
          </div>
        )}
      </div>
    </section>
  )
}
