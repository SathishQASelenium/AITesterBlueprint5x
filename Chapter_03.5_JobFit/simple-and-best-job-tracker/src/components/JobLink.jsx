import { SourceIcon } from './Icons'
import { SOURCE_TONE, linkLabel, sourceIconName } from '../lib/sources'

export default function JobLink({ job, variant = 'icon' }) {
  if (!job.jobUrl) return null

  const iconName = sourceIconName(job.source)
  const label = linkLabel(job.source)
  const tone = SOURCE_TONE[job.source] || SOURCE_TONE.Other
  const href = job.jobUrl

  if (variant === 'button') {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`btn w-full ${tone}`}
        aria-label={`${label} for ${job.company} ${job.title}`}
      >
        <SourceIcon name={iconName} className="h-4 w-4" />
        {label}
      </a>
    )
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        job.source
          ? `Open ${job.company} posting on ${job.source}`
          : `Open ${job.company} job posting`
      }
      title={label}
      data-testid="job-link"
      className={`icon-btn h-7 w-7 ${tone}`}
    >
      <SourceIcon name={iconName} className="h-4 w-4" />
    </a>
  )
}
