import {
  DatabaseIcon,
  DownloadIcon,
  InstallIcon,
  MoonIcon,
  PlusIcon,
  SearchIcon,
  SunIcon,
  UploadIcon,
  WifiOffIcon,
} from './Icons'

export default function Header({
  query,
  onQuery,
  theme,
  onToggleTheme,
  onAdd,
  onExport,
  onImportClick,
  onLoadSamples,
  onRemoveSamples,
  hasSamples,
  online,
  canInstall,
  onInstall,
  sortMode,
  onSort,
  view,
  onView,
  searchRef,
}) {
  return (
    <header className="border-b border-slate-200 bg-white/90 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <DatabaseIcon className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold leading-tight text-slate-900 dark:text-slate-100">
              Job Tracker
            </h1>
            <p className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              Local-first job search board
            </p>
          </div>
        </div>

        {!online && (
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-800 px-2.5 py-1 text-[11px] font-medium text-white dark:bg-slate-700">
            <WifiOffIcon className="h-3.5 w-3.5" />
            Offline
          </span>
        )}

        <div className="relative order-last w-full sm:order-none sm:w-64">
          <label htmlFor="search-input" className="sr-only">
            Search jobs
          </label>
          <SearchIcon className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            id="search-input"
            ref={searchRef}
            data-testid="search-input"
            type="search"
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            placeholder="Search company or role"
            className="input py-1.5 pl-8 pr-8 text-sm"
          />
          {query && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => onQuery('')}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              ×
            </button>
          )}
        </div>

        <select
          aria-label="Sort jobs"
          className="input w-auto py-1.5 text-xs"
          value={sortMode}
          onChange={(event) => onSort(event.target.value)}
        >
          <option value="manual">Manual</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>

        <div
          className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700"
          role="tablist"
          aria-label="View"
        >
          {[
            ['board', 'Board'],
            ['insights', 'Insights'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                view === id
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              onClick={() => onView(id)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="btn btn-primary"
            data-testid="add-job-btn"
            onClick={onAdd}
            title="Add a job (N)"
          >
            <PlusIcon className="h-4 w-4" />
            Add job
          </button>

          {canInstall && (
            <button
              type="button"
              className="btn"
              onClick={onInstall}
              title="Install this app"
            >
              <InstallIcon className="h-4 w-4" />
              Install
            </button>
          )}

          <button
            type="button"
            className="btn"
            data-testid="export-btn"
            onClick={onExport}
            title="Export a JSON backup"
          >
            <DownloadIcon className="h-4 w-4" />
            Export
          </button>

          <button
            type="button"
            className="btn"
            data-testid="import-btn"
            onClick={onImportClick}
            title="Import a JSON backup"
          >
            <UploadIcon className="h-4 w-4" />
            Import
          </button>

          <button
            type="button"
            className="btn"
            data-testid="load-sample-btn"
            onClick={hasSamples ? onRemoveSamples : onLoadSamples}
            title={hasSamples ? 'Remove demo cards only' : 'Load demo cards'}
          >
            {hasSamples ? 'Remove sample data' : 'Load sample data'}
          </button>

          <button
            type="button"
            className="icon-btn"
            data-testid="theme-toggle"
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={onToggleTheme}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  )
}
