import { formatDate } from '../lib/dates'

export default function Insights({ insights }) {
  const { funnel, appliedCount, perWeek, byResume, bySource } = insights
  const maxFunnel = Math.max(1, ...funnel.map((f) => f.count))
  const maxWeek = Math.max(1, ...perWeek.map((w) => w.count))

  return (
    <div className="h-full overflow-y-auto px-4 py-4">
      <div className="mx-auto grid max-w-5xl gap-4 lg:grid-cols-2">
        <Panel title="Funnel" subtitle="Applied → Interview → Offer">
          {appliedCount === 0 ? (
            <Empty />
          ) : (
            <div className="space-y-3">
              {funnel.map((step, index) => {
                const prev = funnel[index - 1]
                const conversion =
                  prev && prev.count
                    ? Math.round((step.count / prev.count) * 100)
                    : null
                return (
                  <div key={step.label}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {step.label}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">
                        {step.count}
                        {conversion != null ? ` · ${conversion}% of ${prev.label}` : ''}
                      </span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-full rounded-full bg-indigo-500"
                        style={{ width: `${(step.count / maxFunnel) * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </Panel>

        <Panel title="Applications per week" subtitle="Grouped by applied date">
          {perWeek.length === 0 ? (
            <Empty />
          ) : (
            <div className="flex h-40 items-end gap-2">
              {perWeek.map((week) => (
                <div key={week.week} className="flex flex-1 flex-col items-center gap-1">
                  <span className="text-[10px] text-slate-500 dark:text-slate-400">
                    {week.count}
                  </span>
                  <div
                    className="w-full rounded-t bg-indigo-400"
                    style={{ height: `${(week.count / maxWeek) * 100}%` }}
                    title={`${week.count} applications`}
                  />
                  <span className="rotate-0 text-[9px] text-slate-400">
                    {formatDate(week.week, { year: undefined })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Panel>

        <RateTable
          title="Interview rate by resume"
          rows={byResume}
          emptyText="Add jobs with resume names to see this."
        />
        <RateTable
          title="Interview rate by source"
          rows={bySource}
          emptyText="Add jobs with a source to see this."
        />
      </div>
    </div>
  )
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
        {title}
      </h2>
      {subtitle && (
        <p className="mb-3 text-[11px] text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      )}
      <div className={subtitle ? '' : 'mt-3'}>{children}</div>
    </section>
  )
}

function RateTable({ title, rows, emptyText }) {
  return (
    <Panel title={title} subtitle="Share of applied jobs that reached Interview or Offer">
      {rows.length === 0 ? (
        <p className="text-xs text-slate-400">{emptyText}</p>
      ) : (
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="text-slate-400">
              <th className="pb-1 font-medium">Name</th>
              <th className="pb-1 text-right font-medium">Applied</th>
              <th className="pb-1 text-right font-medium">Reached</th>
              <th className="pb-1 text-right font-medium">Rate</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.label}
                className="border-t border-slate-100 dark:border-slate-800"
              >
                <td className="py-1.5 text-slate-700 dark:text-slate-200">
                  {row.label}
                </td>
                <td className="py-1.5 text-right text-slate-500 dark:text-slate-400">
                  {row.total}
                </td>
                <td className="py-1.5 text-right text-slate-500 dark:text-slate-400">
                  {row.reached}
                </td>
                <td className="py-1.5 text-right font-semibold text-slate-800 dark:text-slate-100">
                  {row.rate}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </Panel>
  )
}

function Empty() {
  return <p className="text-xs text-slate-400">No data yet. Load sample data to see this.</p>
}
