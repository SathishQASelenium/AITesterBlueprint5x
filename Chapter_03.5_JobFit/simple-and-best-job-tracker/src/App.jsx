import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Header from './components/Header'
import StatsBar from './components/StatsBar'
import Board from './components/Board'
import Insights from './components/Insights'
import JobForm from './components/JobForm'
import DetailDrawer from './components/DetailDrawer'
import ConfirmDialog from './components/ConfirmDialog'
import ShortcutsModal from './components/ShortcutsModal'
import PwaBanners from './components/PwaBanners'
import { useToast } from './components/Toasts'
import { useJobs } from './hooks/useJobs'
import { useTheme, getLastBackupAt, setLastBackupAt } from './hooks/useTheme'
import { useInstallPrompt, useOnline } from './hooks/usePlatform'
import {
  backupIsStale,
  buildExport,
  exportFilename,
  mergeJobs,
  parseBackup,
} from './lib/backup'
import { buildInsights, computeStats, filterJobs, groupByStatus } from './lib/stats'
import { buildSampleJobs, SAMPLE_COUNT } from './lib/sample'
import { STATUS_LABELS } from './constants'
import { formatDateTime } from './lib/dates'

export default function App() {
  const { showToast } = useToast()
  const { theme, toggle: toggleTheme } = useTheme()
  const online = useOnline()
  const { canInstall, promptInstall } = useInstallPrompt()

  const handleError = useCallback(
    (message) => showToast(message, { duration: 6000 }),
    [showToast],
  )

  const {
    jobs,
    loaded,
    dbAvailable,
    createJob,
    saveJob,
    moveJob,
    persistDelete,
    restoreJob,
    loadSamples,
    removeSamples,
    clearAllJobs,
    replaceAll,
    mergeAll,
  } = useJobs({ onError: handleError })

  const [query, setQuery] = useState('')
  const [sortMode, setSortMode] = useState('manual')
  const [view, setView] = useState('board')

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [editing, setEditing] = useState(null)

  const [drawerJobId, setDrawerJobId] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const [importPreview, setImportPreview] = useState(null)
  const [importError, setImportError] = useState('')
  const [backupDismissed, setBackupDismissed] = useState(false)
  const [shortcutsOpen, setShortcutsOpen] = useState(false)
  const [lastBackupAt, setLastBackupState] = useState(getLastBackupAt)

  const fileInputRef = useRef(null)
  const searchRef = useRef(null)

  const drawerJob = jobs.find((j) => j.id === drawerJobId) || null
  const hasSamples = jobs.some((j) => j.isSample)
  const resumeNames = useMemo(
    () => Array.from(new Set(jobs.map((j) => j.resume).filter(Boolean))),
    [jobs],
  )

  const filtered = useMemo(() => filterJobs(jobs, query), [jobs, query])
  const grouped = useMemo(() => groupByStatus(filtered, sortMode), [filtered, sortMode])
  const stats = useMemo(() => computeStats(jobs), [jobs])
  const insights = useMemo(() => buildInsights(jobs), [jobs])
  const noMatches = query.trim() !== '' && filtered.length === 0
  const showBackupReminder =
    loaded && !backupDismissed && backupIsStale(lastBackupAt, jobs.length)

  const handleAdd = () => {
    setEditing(null)
    setFormMode('create')
    setFormOpen(true)
  }

  const handleEdit = (job) => {
    setEditing(job)
    setFormMode('edit')
    setFormOpen(true)
    setDrawerJobId(null)
  }

  const handleOpenDetail = useCallback((job) => setDrawerJobId(job.id), [])

  const handleDeleteRequest = useCallback((job) => {
    setDeleteTarget(job)
    setDrawerJobId(null)
  }, [])

  const performDelete = async () => {
    const job = deleteTarget
    setDeleteTarget(null)
    if (!job) return
    await persistDelete(job.id)
    showToast(`Deleted ${job.company}`, {
      duration: 5000,
      actionLabel: 'Undo',
      onAction: () => restoreJob(job),
    })
  }

  const handleSubmitForm = async (values) => {
    if (formMode === 'edit' && editing) {
      await saveJob(editing.id, values, values.status)
      showToast('Job updated')
    } else {
      await createJob(values)
      showToast('Job added')
    }
    setFormOpen(false)
    setEditing(null)
  }

  const handleSaveNotes = (id, notes) => {
    const job = jobs.find((j) => j.id === id)
    if (job) saveJob(id, { ...job, notes })
  }

  const handleLoadSamples = async () => {
    const count = await loadSamples(buildSampleJobs())
    showToast(
      count > 0
        ? `Loaded ${count} sample job${count === 1 ? '' : 's'}`
        : 'Sample data is already loaded',
    )
  }

  const handleRemoveSamples = async () => {
    await removeSamples()
    showToast('Sample data removed')
  }

  const handleClearAll = async () => {
    await clearAllJobs()
    setConfirmClear(false)
    showToast('All data cleared')
  }

  const handleExport = () => {
    const payload = buildExport(jobs)
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = exportFilename()
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
    const now = new Date().toISOString()
    setLastBackupAt(now)
    setLastBackupState(now)
    showToast(`Exported ${jobs.length} job${jobs.length === 1 ? '' : 's'}`)
  }

  const handleImportClick = () => {
    setImportError('')
    fileInputRef.current?.click()
  }

  const handleFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const text = await file.text()
    const result = parseBackup(text)
    if (!result.ok) {
      setImportError(result.error)
      showToast(result.error, { duration: 6000 })
      return
    }
    setImportPreview(result)
  }

  const applyImport = async (strategy) => {
    const incoming = importPreview.jobs
    if (strategy === 'replace') await replaceAll(incoming)
    else await mergeAll(incoming)
    setImportPreview(null)
    showToast(
      `${strategy === 'replace' ? 'Imported' : 'Merged'} ${incoming.length} job${
        incoming.length === 1 ? '' : 's'
      }`,
    )
  }

  const handleInstall = async () => {
    const accepted = await promptInstall()
    if (accepted) showToast('Installing app…')
  }

  useEffect(() => {
    if (!loaded) return
    function isTyping(el) {
      if (!el) return false
      const tag = el.tagName
      return (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        el.isContentEditable
      )
    }
    function onKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      if (isTyping(document.activeElement)) return
      if (formOpen || drawerJobId || deleteTarget || confirmClear || importPreview || shortcutsOpen) {
        return
      }
      if (event.key === 'n' || event.key === 'N') {
        event.preventDefault()
        handleAdd()
      } else if (event.key === '/') {
        event.preventDefault()
        searchRef.current?.focus()
      } else if (event.key === '?') {
        event.preventDefault()
        setShortcutsOpen(true)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [
    loaded,
    formOpen,
    drawerJobId,
    deleteTarget,
    confirmClear,
    importPreview,
    shortcutsOpen,
  ])

  return (
    <div className="flex h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        query={query}
        onQuery={setQuery}
        theme={theme}
        onToggleTheme={toggleTheme}
        onAdd={handleAdd}
        onExport={handleExport}
        onImportClick={handleImportClick}
        onLoadSamples={handleLoadSamples}
        onRemoveSamples={handleRemoveSamples}
        hasSamples={hasSamples}
        online={online}
        canInstall={canInstall}
        onInstall={handleInstall}
        sortMode={sortMode}
        onSort={setSortMode}
        view={view}
        onView={setView}
        searchRef={searchRef}
      />
      <StatsBar stats={stats} />

      {!dbAvailable && loaded && (
        <div className="border-b border-amber-300 bg-amber-50 px-4 py-2 text-xs text-amber-800 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-200">
          This browser is blocking local storage (IndexedDB), possibly because of
          private mode. Changes will not be saved after you close the tab.
        </div>
      )}

      {showBackupReminder && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-indigo-200 bg-indigo-50 px-4 py-2 text-xs text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-200">
          <span>
            It has been a while since your last backup
            {lastBackupAt ? ` (${formatDateTime(lastBackupAt)})` : ''}.
          </span>
          <div className="flex gap-2">
            <button type="button" className="btn btn-primary py-1 text-xs" onClick={handleExport}>
              Export now
            </button>
            <button
              type="button"
              className="btn py-1 text-xs"
              onClick={() => setBackupDismissed(true)}
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="min-h-0 flex-1">
        {!loaded ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Loading your jobs…
          </div>
        ) : view === 'insights' ? (
          <Insights insights={insights} />
        ) : jobs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-2xl dark:bg-indigo-900/40">
              📋
            </div>
            <h2 className="text-lg font-semibold">No jobs yet</h2>
            <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Add your first job, or load 13 sample cards to explore the board.
            </p>
            <div className="flex gap-2">
              <button type="button" className="btn btn-primary" onClick={handleAdd}>
                Add a job
              </button>
              <button
                type="button"
                className="btn"
                data-testid="empty-load-sample-btn"
                onClick={handleLoadSamples}
              >
                Load sample data
              </button>
            </div>
          </div>
        ) : noMatches ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <h2 className="text-lg font-semibold">No matches</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Nothing matches “{query}”.
            </p>
            <button type="button" className="btn" onClick={() => setQuery('')}>
              Clear search
            </button>
          </div>
        ) : (
          <div className="h-full p-3">
            <Board
              grouped={grouped}
              onMove={moveJob}
              onOpen={handleOpenDetail}
              onDelete={handleDeleteRequest}
            />
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white px-4 py-2 text-center text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
        Your data is stored only in this browser. Use Export to back it up.
        <button
          type="button"
          className="ml-2 underline hover:text-slate-700 dark:hover:text-slate-200"
          onClick={() => setConfirmClear(true)}
        >
          Clear all data
        </button>
        <button
          type="button"
          className="ml-2 underline hover:text-slate-700 dark:hover:text-slate-200"
          onClick={() => setShortcutsOpen(true)}
        >
          Shortcuts (?)
        </button>
      </footer>

      <input
        ref={fileInputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        aria-label="Import backup file"
        onChange={handleFile}
      />

      <JobForm
        open={formOpen}
        mode={formMode}
        job={editing}
        resumes={resumeNames}
        allJobs={jobs}
        onClose={() => {
          setFormOpen(false)
          setEditing(null)
        }}
        onSubmit={handleSubmitForm}
      />

      {drawerJob && (
        <DetailDrawer
          job={drawerJob}
          onClose={() => setDrawerJobId(null)}
          onSaveNotes={handleSaveNotes}
          onEdit={handleEdit}
          onDelete={handleDeleteRequest}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this job?"
        description={
          deleteTarget
            ? `${deleteTarget.company} — ${deleteTarget.title} will be removed. You can undo for 5 seconds.`
            : ''
        }
        confirmLabel="Delete"
        onConfirm={performDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear all data?"
        description="This deletes every job in this browser, including real and sample cards. Export first if you want a backup."
        confirmLabel="Clear everything"
        onConfirm={handleClearAll}
        onCancel={() => setConfirmClear(false)}
      />

      {importPreview && (
        <ConfirmDialog
          open
          title="Import backup"
          description={`${importPreview.jobs.length} job${
            importPreview.jobs.length === 1 ? '' : 's'
          } found in the file${
            importPreview.exportedAt
              ? ` (exported ${formatDateTime(importPreview.exportedAt)})`
              : ''
          }.`}
          tone="primary"
          confirmLabel="Merge by id"
          cancelLabel="Cancel"
          onConfirm={() => applyImport('merge')}
          onCancel={() => setImportPreview(null)}
        >
          <div className="mt-3 flex flex-col gap-2">
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => applyImport('replace')}
            >
              Replace all existing jobs
            </button>
            <p className="text-[11px] text-slate-400">
              Merge keeps your current jobs and updates any with the same id.
              Replace deletes everything first.
            </p>
          </div>
        </ConfirmDialog>
      )}

      {importError && (
        <div className="sr-only" role="alert">
          {importError}
        </div>
      )}

      <ShortcutsModal open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {view === 'board' && query && (
        <p className="sr-only" aria-live="polite">
          {filtered.length} job{filtered.length === 1 ? '' : 's'} match.
        </p>
      )}

      <PwaBanners
        onOfflineReady={() => showToast('Ready to work offline', { duration: 3000 })}
      />
      <StatusSummaryA11y grouped={grouped} />
    </div>
  )
}

function StatusSummaryA11y({ grouped }) {
  const summary = Object.entries(grouped)
    .map(([status, list]) => `${STATUS_LABELS[status]}: ${list.length}`)
    .join(', ')
  return (
    <p className="sr-only" aria-live="polite">
      {summary}
    </p>
  )
}
