export default function StatsBar({ stats }) {
  const items = [
    { label: 'Total', value: stats.total },
    { label: 'Applied', value: stats.applied },
    { label: 'Interviews', value: stats.interviews },
    { label: 'Offers', value: stats.offers },
    { label: 'Rejected', value: stats.rejected },
    { label: 'Interview rate', value: `${stats.interviewRate}%` },
  ]
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-slate-200 bg-white px-4 py-2 dark:border-slate-800 dark:bg-slate-950">
      {items.map((item) => (
        <div key={item.label} className="flex items-baseline gap-1.5">
          <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {item.value}
          </span>
          <span className="text-[11px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  )
}
