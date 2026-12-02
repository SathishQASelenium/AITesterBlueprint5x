import { describe, expect, it } from 'vitest'
import {
  detectSourceFromUrl,
  linkLabel,
  sourceIconName,
} from './sources'
import { normalizeJob, needsMigration } from './migrate'

describe('source detection', () => {
  it('detects LinkedIn and Naukri hosts', () => {
    expect(detectSourceFromUrl('https://www.linkedin.com/jobs/view/1')).toBe(
      'LinkedIn',
    )
    expect(detectSourceFromUrl('https://www.naukri.com/job-listings-1')).toBe(
      'Naukri',
    )
    expect(detectSourceFromUrl('https://in.linkedin.com/jobs/view/1')).toBe(
      'LinkedIn',
    )
  })

  it('returns null for unknown or invalid URLs', () => {
    expect(detectSourceFromUrl('https://boards.greenhouse.io/acme')).toBe(null)
    expect(detectSourceFromUrl('not a url')).toBe(null)
    expect(detectSourceFromUrl('')).toBe(null)
  })
})

describe('source-aware labels and icons', () => {
  it('names the label from the source', () => {
    expect(linkLabel('LinkedIn')).toBe('Open LinkedIn posting')
    expect(linkLabel('Naukri')).toBe('Open Naukri posting')
    expect(linkLabel('Careers page')).toBe('Open Careers page posting')
    expect(linkLabel('Referral')).toBe('Open job posting')
    expect(linkLabel('Other')).toBe('Open job posting')
    expect(linkLabel('')).toBe('Open job posting')
  })

  it('picks a distinct icon per source', () => {
    expect(sourceIconName('LinkedIn')).toBe('linkedin')
    expect(sourceIconName('Naukri')).toBe('naukri')
    expect(sourceIconName('Careers page')).toBe('globe')
    expect(sourceIconName('Referral')).toBe('users')
    expect(sourceIconName('Other')).toBe('link')
    expect(sourceIconName(undefined)).toBe('link')
  })
})

describe('linkedinUrl migration', () => {
  it('moves linkedinUrl onto jobUrl and drops the old key', () => {
    const legacy = {
      id: '1',
      company: 'Acme',
      title: 'SDET',
      linkedinUrl: 'https://www.naukri.com/x',
    }
    const next = normalizeJob(legacy)
    expect(next.jobUrl).toBe('https://www.naukri.com/x')
    expect('linkedinUrl' in next).toBe(false)
  })

  it('leaves already-migrated jobs untouched', () => {
    const job = { id: '1', jobUrl: 'https://example.com' }
    expect(normalizeJob(job)).toBe(job)
    expect(needsMigration(job)).toBe(false)
  })

  it('flags legacy records needing a write', () => {
    expect(needsMigration({ id: '1', linkedinUrl: 'https://a.com' })).toBe(true)
    expect(needsMigration({ id: '1', jobUrl: 'https://a.com' })).toBe(false)
  })
})
