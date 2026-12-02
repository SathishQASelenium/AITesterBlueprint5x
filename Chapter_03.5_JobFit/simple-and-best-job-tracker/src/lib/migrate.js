export function normalizeJob(job) {
  if (!job || typeof job !== 'object') return job
  if (job.jobUrl || !job.linkedinUrl) return job
  const { linkedinUrl, ...rest } = job
  return { ...rest, jobUrl: linkedinUrl }
}

export function normalizeJobs(jobs) {
  return jobs.map(normalizeJob)
}

export function needsMigration(job) {
  return Boolean(job && !job.jobUrl && job.linkedinUrl)
}
