import { useEffect, useMemo, useRef, useState } from 'react'
import Modal from './Modal'
import { SOURCES, STATUSES, DEFAULT_RESUMES } from '../constants'
import { addDays, toDateISO } from '../lib/dates'
import { isDuplicate, validateJob } from '../lib/validation'
import { detectSourceFromUrl } from '../lib/sources'

const NOTE_SOURCE = 'Follow-up reminders use this date'

function emptyForm() {
  return {
    company: '',
    title: '',
    jobUrl: '',
    resume: '',
    appliedDate: '',
    source: 'LinkedIn',
    followUpDate: '',
    salaryRange: '',
    notes: '',
    status: 'wishlist',
  }
}

export default function JobForm({
  open,
  mode = 'create',
  job,
  resumes = [],
  allJobs = [],
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [duplicateWarning, setDuplicateWarning] = useState(false)
  const firstNameRef = useRef(null)

  const resumeOptions = useMemo(
    () => Array.from(new Set([...DEFAULT_RESUMES, ...resumes])).filter(Boolean),
    [resumes],
  )

  useEffect(() => {
    if (!open) return
    if (mode === 'edit' && job) {
      setForm({
        company: job.company,
        title: job.title,
        jobUrl: job.jobUrl || '',
        resume: job.resume || '',
        appliedDate: job.appliedDate || '',
        source: job.source || 'LinkedIn',
        followUpDate: job.followUpDate || '',
        salaryRange: job.salaryRange || '',
        notes: job.notes || '',
        status: job.status,
      })
    } else {
      setForm(emptyForm())
    }
    setErrors({})
    setDuplicateWarning(false)
  }, [open, mode, job])

  function setField(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  function handleStatus(status) {
    setForm((prev) => {
      const next = { ...prev, status }
      if (status !== 'wishlist' && !prev.appliedDate) {
        const today = toDateISO()
        next.appliedDate = today
        if (!prev.followUpDate) next.followUpDate = addDays(today, 7)
      }
      if (status === 'wishlist') {
        next.appliedDate = ''
        next.followUpDate = ''
      }
      return next
    })
  }

  function submit(event) {
    event.preventDefault()
    const trimmed = {
      ...form,
      company: form.company.trim(),
      title: form.title.trim(),
      jobUrl: form.jobUrl.trim(),
      resume: form.resume.trim(),
      salaryRange: form.salaryRange.trim(),
      notes: form.notes.trim(),
    }
    const nextErrors = validateJob(trimmed)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    const duplicate = isDuplicate(allJobs, {
      id: job?.id,
      company: trimmed.company,
      title: trimmed.title,
    })
    if (duplicate && !duplicateWarning) {
      setDuplicateWarning(true)
      return
    }
    onSubmit(trimmed)
  }

  const footerStatus = form.status

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'edit' ? 'Edit job' : 'Add a job'}
      testId="job-form"
      footer={
        <div className="flex items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap">Column</span>
            <select
              aria-label="Status"
              className="input w-auto py-1 text-xs"
              value={footerStatus}
              onChange={(event) => handleStatus(event.target.value)}
            >
              {STATUSES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          <div className="flex gap-2">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              form="job-form-el"
              data-testid="save-job-btn"
              className="btn btn-primary"
            >
              {mode === 'edit' ? 'Save changes' : 'Add job'}
            </button>
          </div>
        </div>
      }
    >
      <form id="job-form-el" onSubmit={submit} noValidate>
        <div className="grid gap-4">
          <div>
            <label className="field-label" htmlFor="jt-company">
              Company <span className="text-rose-500">*</span>
            </label>
            <input
              id="jt-company"
              ref={firstNameRef}
              data-autofocus
              className="input"
              value={form.company}
              onChange={(event) => setField('company', event.target.value)}
              aria-invalid={Boolean(errors.company)}
              aria-describedby={errors.company ? 'jt-company-error' : undefined}
              placeholder="Acme Robotics"
            />
            {errors.company && (
              <p id="jt-company-error" className="mt-1 text-xs text-rose-600">
                {errors.company}
              </p>
            )}
          </div>

          <div>
            <label className="field-label" htmlFor="jt-title">
              Role <span className="text-rose-500">*</span>
            </label>
            <input
              id="jt-title"
              className="input"
              value={form.title}
              onChange={(event) => setField('title', event.target.value)}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'jt-title-error' : undefined}
              placeholder="Senior SDET"
            />
            {errors.title && (
              <p id="jt-title-error" className="mt-1 text-xs text-rose-600">
                {errors.title}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="jt-joburl">
                Job posting URL
              </label>
              <input
                id="jt-joburl"
                type="url"
                className="input"
                value={form.jobUrl}
                onChange={(event) => {
                  const value = event.target.value
                  setField('jobUrl', value)
                  const detected = detectSourceFromUrl(value)
                  if (detected && detected !== form.source) {
                    setField('source', detected)
                  }
                }}
                aria-invalid={Boolean(errors.jobUrl)}
                aria-describedby={errors.jobUrl ? 'jt-joburl-error' : undefined}
                placeholder="https://www.linkedin.com/jobs/view/... or https://www.naukri.com/..."
              />
              {errors.jobUrl && (
                <p id="jt-joburl-error" className="mt-1 text-xs text-rose-600">
                  {errors.jobUrl}
                </p>
              )}
              <p className="mt-1 text-[11px] text-slate-400">
                The icon and label follow the Source field.
              </p>
            </div>

            <div>
              <label className="field-label" htmlFor="jt-resume">
                Resume
              </label>
              <input
                id="jt-resume"
                list="resume-options"
                className="input"
                value={form.resume}
                onChange={(event) => setField('resume', event.target.value)}
                placeholder="Pick or type a new name"
              />
              <datalist id="resume-options">
                {resumeOptions.map((name) => (
                  <option key={name} value={name} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="jt-applied">
                Applied date
              </label>
              <input
                id="jt-applied"
                type="date"
                className="input"
                value={form.appliedDate}
                disabled={form.status === 'wishlist'}
                onChange={(event) => setField('appliedDate', event.target.value)}
              />
              {form.status === 'wishlist' && (
                <p className="mt-1 text-[11px] text-slate-400">
                  Set automatically when a card leaves Wishlist.
                </p>
              )}
            </div>

            <div>
              <label className="field-label" htmlFor="jt-followup">
                Follow-up date
              </label>
              <input
                id="jt-followup"
                type="date"
                className="input"
                value={form.followUpDate}
                title={NOTE_SOURCE}
                onChange={(event) => setField('followUpDate', event.target.value)}
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Defaults to 7 days after applying.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="jt-source">
                Source
              </label>
              <select
                id="jt-source"
                className="input"
                value={form.source}
                onChange={(event) => setField('source', event.target.value)}
              >
                {SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="field-label" htmlFor="jt-salary">
                Salary range
              </label>
              <input
                id="jt-salary"
                className="input"
                value={form.salaryRange}
                onChange={(event) => setField('salaryRange', event.target.value)}
                placeholder="₹25-30 LPA or $150-180K"
              />
            </div>
          </div>

          <div>
            <label className="field-label" htmlFor="jt-notes">
              Notes
            </label>
            <textarea
              id="jt-notes"
              rows={3}
              className="input resize-y"
              value={form.notes}
              onChange={(event) => setField('notes', event.target.value)}
              placeholder="Recruiter name, referral info, next steps..."
            />
          </div>

          {duplicateWarning && (
            <div
              role="alert"
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:border-amber-700 dark:bg-amber-900/30 dark:text-amber-200"
            >
              A job with this company and role already exists. Click save again
              to add it anyway.
            </div>
          )}
        </div>
      </form>
    </Modal>
  )
}
