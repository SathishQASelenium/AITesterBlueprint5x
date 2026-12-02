export function isHttpUrl(value) {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function validateJob(job) {
  const errors = {}
  if (!job.company || !job.company.trim()) {
    errors.company = 'Company is required'
  }
  if (!job.title || !job.title.trim()) {
    errors.title = 'Role is required'
  }
  if (job.jobUrl && !isHttpUrl(job.jobUrl.trim())) {
    errors.jobUrl = 'Enter a valid http(s) URL'
  }
  return errors
}

export function isDuplicate(jobs, job) {
  const company = job.company.trim().toLowerCase()
  const title = job.title.trim().toLowerCase()
  return jobs.some(
    (j) =>
      j.id !== job.id &&
      j.company.trim().toLowerCase() === company &&
      j.title.trim().toLowerCase() === title,
  )
}
